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

  await store.query(
    "CREATE NODE TABLE Token(name STRING, value STRING, PRIMARY KEY(name))",
  );
  await store.query(
    "CREATE NODE TABLE Component(name STRING, PRIMARY KEY(name))",
  );
  await store.query(
    "CREATE NODE TABLE Variant(id STRING, name STRING, PRIMARY KEY(id))",
  );
  await store.query("CREATE REL TABLE HAS_VARIANT(FROM Component TO Variant)");
  await store.query(
    "CREATE REL TABLE USES_TOKEN(FROM Variant TO Token, role STRING)",
  );

  for (const { name, value } of tokens) {
    await store.query("CREATE (:Token {name: $name, value: $value})", {
      name,
      value: String(value),
    });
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
