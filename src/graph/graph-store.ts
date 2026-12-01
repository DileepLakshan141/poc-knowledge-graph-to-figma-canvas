import { Connection, Database, type LbugValue } from "@ladybugdb/core";

export class GraphStore {
  private readonly db = new Database(":memory:");
  private readonly connection = new Connection(this.db);

  async query(cypher: string, params: Record<string, LbugValue> = {}) {
    const statement = await this.connection.prepare(cypher);
    if (!statement.isSuccess()) throw new Error(statement.getErrorMessage());

    const result = await this.connection.execute(statement, params);
    if (Array.isArray(result)) throw new Error("Expected one result");
    return result.getAll();
  }

  async close() {
    await this.connection.close();
    await this.db.close();
  }
}
