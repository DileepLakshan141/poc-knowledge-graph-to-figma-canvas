import type { GraphStore } from "./graph-store";

export class ScreenSpecRepository {
  constructor(private readonly store: GraphStore) {}

  async findByScreen(screen: string) {
    const { title, next } = await this.findScreen(screen);

    return {
      screen,
      title,
      next,
      components: await this.findComponents(screen),
      variants: await this.findVariants(screen),
      rules: await this.findRules(screen),
    };
  }

  private async findScreen(screen: string) {
    const rows = await this.store.query(
      "MATCH (s:Screen {id: $screen}) OPTIONAL MATCH (s)-[:FOLLOWED_BY]->(n:Screen) RETURN s.title AS title, n.id AS next",
      { screen },
    );
    if (rows.length === 0) throw new Error(`Unknown screen: ${screen}`);

    return {
      title: rows[0]?.title,
      next: rows.map((row) => row.next).filter(Boolean),
    };
  }

  private findComponents(screen: string) {
    return this.store.query(
      `MATCH (:Screen {id: $screen})-[:CONTAINS]->(c:Component)
       OPTIONAL MATCH (c)-[:HAS_HEIGHT]->(h:Token)
       RETURN c.name AS component, h.name AS heightToken, h.value AS height
       ORDER BY component`,
      { screen },
    );
  }

  private findVariants(screen: string) {
    return this.store.query(
      `MATCH (:Screen {id: $screen})-[:CONTAINS]->(c:Component)-[:HAS_VARIANT]->(v:Variant)-[u:USES_TOKEN]->(t:Token)
       RETURN c.name AS component, v.name AS variant, u.role AS role, t.name AS token, t.value AS value
       ORDER BY component, variant, role`,
      { screen },
    );
  }

  private findRules(screen: string) {
    return this.store.query(
      `MATCH (:Screen {id: $screen})-[:CONSTRAINED_BY]->(r:Rule) RETURN r.id AS id, r.text AS text
       UNION
       MATCH (:Screen {id: $screen})-[:CONTAINS]->(:Component)-[:CONSTRAINED_BY]->(r:Rule) RETURN r.id AS id, r.text AS text`,
      { screen },
    );
  }
}
