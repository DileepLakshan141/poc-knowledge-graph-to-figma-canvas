import type { Design } from "../design/design-schema";
import { findUnknownTokens } from "../design/find-unknown-tokens";
import type { Token } from "../tokens/token-loader";
import type { GraphStore } from "./graph-store";

export async function loadDesign(
  store: GraphStore,
  tokens: Token[],
  design: Design,
) {
  const unknown = findUnknownTokens(
    design,
    tokens.map((token) => token.name),
  );
  if (unknown.length > 0)
    throw new Error(`Unknown tokens: ${unknown.join(", ")}`);


  for (const { name, value, role = "", themes = {} } of tokens) {
    await store.query(
      "CREATE (:Token {name: $name, value: $value, role: $role})",
      { name, value: String(value), role },
    );

    for (const [theme, hex] of Object.entries(themes)) {
      // MERGE creates the theme only the first time it is seen.
      await store.query("MERGE (:Theme {name: $theme})", { theme });
      await store.query(
        "MATCH (t:Token {name: $name}), (m:Theme {name: $theme}) CREATE (t)-[:HAS_VALUE {value: $hex}]->(m)",
        { name, theme, hex },
      );
    }
  }

  for (const component of design.components) {
    await store.query("CREATE (:Component {name: $name})", {
      name: component.name,
    });

    for (const variant of component.variants) {
      const id = `${component.name}.${variant.name}`;
      await store.query(
        "MATCH (c:Component {name: $component}) CREATE (c)-[:HAS_VARIANT]->(:Variant {id: $id, name: $name})",
        { component: component.name, id, name: variant.name },
      );

      for (const role of ["background", "text"] as const) {
        await store.query(
          "MATCH (v:Variant {id: $id}), (t:Token {name: $token}) CREATE (v)-[:USES_TOKEN {role: $role}]->(t)",
          { id, token: variant[role], role },
        );
      }
    }
  }
}
