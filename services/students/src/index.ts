import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { buildSubgraphSchema } from "@apollo/subgraph";
import { parse } from "graphql";
import {
  createStudent,
  deleteStudent,
  getStudent,
  getStudents,
  updateStudent,
} from "./store.js";

const typeDefs = parse(`#graphql
  extend type Query {
    students: [Student!]!
    student(id: ID!): Student
  }

  extend type Mutation {
    createStudent(input: CreateStudentInput!): Student!
    updateStudent(id: ID!, input: UpdateStudentInput!): Student
    deleteStudent(id: ID!): Boolean!
  }

  type Student @key(fields: "id") {
    id: ID!
    fullName: String!
    groupNumber: String!
    email: String!
    phone: String!
    createdAt: String!
  }

  input CreateStudentInput {
    fullName: String!
    groupNumber: String!
    email: String!
    phone: String!
  }

  input UpdateStudentInput {
    fullName: String
    groupNumber: String
    email: String
    phone: String
  }
`);

const resolvers = {
  Query: {
    students: () => getStudents(),
    student: (_: unknown, { id }: { id: string }) => getStudent(id),
  },
  Mutation: {
    createStudent: (
      _: unknown,
      { input }: { input: Parameters<typeof createStudent>[0] }
    ) => createStudent(input),
    updateStudent: (
      _: unknown,
      { id, input }: { id: string; input: Parameters<typeof updateStudent>[1] }
    ) => updateStudent(id, input),
    deleteStudent: (_: unknown, { id }: { id: string }) => deleteStudent(id),
  },
  Student: {
    __resolveReference(reference: { id: string }) {
      return getStudent(reference.id);
    },
  },
};

const server = new ApolloServer({
  schema: buildSubgraphSchema({ typeDefs, resolvers }),
});

const port = 4001;

startStandaloneServer(server, {
  listen: { port },
}).then(({ url }) => {
  console.log(`Students service ready at ${url}`);
});
