import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { buildSubgraphSchema } from "@apollo/subgraph";
import { parse } from "graphql";
import {
  createPrintRequest,
  deletePrintRequest,
  getPrintRequest,
  getPrintRequests,
  updatePrintRequest,
} from "./store.js";

const typeDefs = parse(`#graphql
  extend type Query {
    printRequests: [PrintRequest!]!
    printRequest(id: ID!): PrintRequest
  }

  extend type Mutation {
    createPrintRequest(input: CreatePrintRequestInput!): PrintRequest!
    updatePrintRequest(id: ID!, input: UpdatePrintRequestInput!): PrintRequest
    deletePrintRequest(id: ID!): Boolean!
  }

  enum PrintRequestStatus {
    NEW
    IN_PROGRESS
    READY
    COMPLETED
    CANCELLED
  }

  type Student @key(fields: "id") {
    id: ID!
  }

  type PrintService @key(fields: "id") {
    id: ID!
  }

  type PrintRequest @key(fields: "id") {
    id: ID!
    studentId: ID!
    student: Student
    items: [PrintRequestItem!]!
    status: PrintRequestStatus!
    total: Float!
    comment: String
    createdAt: String!
  }

  type PrintRequestItem {
    serviceId: ID!
    service: PrintService
    quantity: Int!
    priceAtRequest: Float!
  }

  input PrintRequestItemInput {
    serviceId: ID!
    quantity: Int!
    priceAtRequest: Float!
  }

  input CreatePrintRequestInput {
    studentId: ID!
    items: [PrintRequestItemInput!]!
    comment: String
    status: PrintRequestStatus
  }

  input UpdatePrintRequestInput {
    studentId: ID
    items: [PrintRequestItemInput!]
    status: PrintRequestStatus
    comment: String
  }
`);

const resolvers = {
  Query: {
    printRequests: () => getPrintRequests(),
    printRequest: (_: unknown, { id }: { id: string }) => getPrintRequest(id),
  },
  Mutation: {
    createPrintRequest: (
      _: unknown,
      { input }: { input: Parameters<typeof createPrintRequest>[0] }
    ) => createPrintRequest(input),
    updatePrintRequest: (
      _: unknown,
      {
        id,
        input,
      }: { id: string; input: Parameters<typeof updatePrintRequest>[1] }
    ) => updatePrintRequest(id, input),
    deletePrintRequest: (_: unknown, { id }: { id: string }) =>
      deletePrintRequest(id),
  },
  PrintRequest: {
    student(parent: { studentId: string }) {
      return { __typename: "Student", id: parent.studentId };
    },
  },
  PrintRequestItem: {
    service(parent: { serviceId: string }) {
      return { __typename: "PrintService", id: parent.serviceId };
    },
  },
};

const server = new ApolloServer({
  schema: buildSubgraphSchema({ typeDefs, resolvers }),
});

const port = 4003;

startStandaloneServer(server, {
  listen: { port },
}).then(({ url }) => {
  console.log(`Print Requests service ready at ${url}`);
});
