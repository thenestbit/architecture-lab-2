import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { buildSubgraphSchema } from "@apollo/subgraph";
import { parse } from "graphql";
import {
  createPrintService,
  deletePrintService,
  getPrintService,
  getPrintServices,
  updatePrintService,
} from "./store.js";

const typeDefs = parse(`#graphql
  extend type Query {
    printServices: [PrintService!]!
    printService(id: ID!): PrintService
  }

  extend type Mutation {
    createPrintService(input: CreatePrintServiceInput!): PrintService!
    updatePrintService(id: ID!, input: UpdatePrintServiceInput!): PrintService
    deletePrintService(id: ID!): Boolean!
  }

  type PrintService @key(fields: "id") {
    id: ID!
    name: String!
    description: String!
    price: Float!
    available: Boolean!
    createdAt: String!
  }

  input CreatePrintServiceInput {
    name: String!
    description: String!
    price: Float!
    available: Boolean!
  }

  input UpdatePrintServiceInput {
    name: String
    description: String
    price: Float
    available: Boolean
  }
`);

const resolvers = {
  Query: {
    printServices: () => getPrintServices(),
    printService: (_: unknown, { id }: { id: string }) => getPrintService(id),
  },
  Mutation: {
    createPrintService: (
      _: unknown,
      { input }: { input: Parameters<typeof createPrintService>[0] }
    ) => createPrintService(input),
    updatePrintService: (
      _: unknown,
      {
        id,
        input,
      }: { id: string; input: Parameters<typeof updatePrintService>[1] }
    ) => updatePrintService(id, input),
    deletePrintService: (_: unknown, { id }: { id: string }) =>
      deletePrintService(id),
  },
  PrintService: {
    __resolveReference(reference: { id: string }) {
      return getPrintService(reference.id);
    },
  },
};

const server = new ApolloServer({
  schema: buildSubgraphSchema({ typeDefs, resolvers }),
});

const port = 4002;

startStandaloneServer(server, {
  listen: { port },
}).then(({ url }) => {
  console.log(`Print Services service ready at ${url}`);
});
