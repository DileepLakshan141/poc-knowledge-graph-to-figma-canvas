import type { GraphStore } from "./graph-store";

const NODE_TABLES = [
  "CREATE NODE TABLE Token(name STRING, value STRING, role STRING, PRIMARY KEY(name))",
  "CREATE NODE TABLE Theme(name STRING, PRIMARY KEY(name))",
  "CREATE NODE TABLE Component(name STRING, PRIMARY KEY(name))",
  "CREATE NODE TABLE Variant(id STRING, name STRING, PRIMARY KEY(id))",
  "CREATE NODE TABLE Screen(id STRING, title STRING, PRIMARY KEY(id))",
  "CREATE NODE TABLE Rule(id STRING, text STRING, PRIMARY KEY(id))",
];

// Node tables come first: an edge table can only join tables that exist.
const REL_TABLES = [
  "CREATE REL TABLE HAS_VALUE(FROM Token TO Theme, value STRING)",
  "CREATE REL TABLE HAS_VARIANT(FROM Component TO Variant)",
  "CREATE REL TABLE USES_TOKEN(FROM Variant TO Token, role STRING)",
  "CREATE REL TABLE HAS_HEIGHT(FROM Component TO Token)",
  "CREATE REL TABLE CONTAINS(FROM Screen TO Component)",
  "CREATE REL TABLE FOLLOWED_BY(FROM Screen TO Screen)",
  "CREATE REL TABLE CONSTRAINED_BY(FROM Component TO Rule, FROM Screen TO Rule)",
];

export async function createSchema(store: GraphStore) {
  for (const statement of [...NODE_TABLES, ...REL_TABLES]) {
    await store.query(statement);
  }
}
