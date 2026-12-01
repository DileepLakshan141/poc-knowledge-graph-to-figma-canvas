import type { Design } from "../design/design-schema";
import type { Rule } from "../rules/rules-schema";
import { ScreenId } from "../shared/names";
import type { GraphStore } from "./graph-store";

export async function loadScreensAndRules(
  store: GraphStore,
  design: Design,
  rules: Rule[],
) {
  await store.query(
    "CREATE NODE TABLE Screen(id STRING, title STRING, PRIMARY KEY(id))",
  );
  await store.query(
    "CREATE NODE TABLE Rule(id STRING, text STRING, PRIMARY KEY(id))",
  );
  await store.query("CREATE REL TABLE HAS_HEIGHT(FROM Component TO Token)");
  await store.query("CREATE REL TABLE CONTAINS(FROM Screen TO Component)");
  await store.query("CREATE REL TABLE FOLLOWED_BY(FROM Screen TO Screen)");
  await store.query(
    "CREATE REL TABLE CONSTRAINED_BY(FROM Component TO Rule, FROM Screen TO Rule)",
  );

  for (const { name, heightToken } of design.components) {
    if (!heightToken) continue;
    await store.query(
      "MATCH (c:Component {name: $name}), (t:Token {name: $token}) CREATE (c)-[:HAS_HEIGHT]->(t)",
      { name, token: heightToken },
    );
  }

  for (const { id, title, components } of design.screens) {
    await store.query("CREATE (:Screen {id: $id, title: $title})", {
      id,
      title,
    });

    for (const component of components) {
      await store.query(
        "MATCH (s:Screen {id: $id}), (c:Component {name: $component}) CREATE (s)-[:CONTAINS]->(c)",
        { id, component },
      );
    }
  }

  // A second pass, because both screens must exist before they can be linked.
  for (const { id, next } of design.screens) {
    for (const target of next) {
      await store.query(
        "MATCH (a:Screen {id: $id}), (b:Screen {id: $target}) CREATE (a)-[:FOLLOWED_BY]->(b)",
        { id, target },
      );
    }
  }

  for (const { id, text, appliesTo } of rules) {
    await store.query("CREATE (:Rule {id: $id, text: $text})", { id, text });

    for (const target of appliesTo) {
      const node = ScreenId.safeParse(target).success
        ? "Screen {id: $target}"
        : "Component {name: $target}";
      await store.query(
        `MATCH (n:${node}), (r:Rule {id: $id}) CREATE (n)-[:CONSTRAINED_BY]->(r)`,
        {
          target,
          id,
        },
      );
    }
  }
}
