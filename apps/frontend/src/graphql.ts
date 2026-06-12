import { ApolloClient, InMemoryCache, gql } from "@apollo/client";

export const client = new ApolloClient({
  uri: "http://localhost:4000/graphql",
  cache: new InMemoryCache(),
});

export const GET_STUDENTS = gql`
  query GetStudents {
    students {
      id
      fullName
      groupNumber
      email
      phone
      createdAt
    }
  }
`;

export const CREATE_STUDENT = gql`
  mutation CreateStudent($input: CreateStudentInput!) {
    createStudent(input: $input) {
      id
      fullName
      groupNumber
      email
      phone
    }
  }
`;

export const UPDATE_STUDENT = gql`
  mutation UpdateStudent($id: ID!, $input: UpdateStudentInput!) {
    updateStudent(id: $id, input: $input) {
      id
      fullName
      groupNumber
      email
      phone
    }
  }
`;

export const DELETE_STUDENT = gql`
  mutation DeleteStudent($id: ID!) {
    deleteStudent(id: $id)
  }
`;

export const GET_PRINT_SERVICES = gql`
  query GetPrintServices {
    printServices {
      id
      name
      description
      price
      available
      createdAt
    }
  }
`;

export const CREATE_PRINT_SERVICE = gql`
  mutation CreatePrintService($input: CreatePrintServiceInput!) {
    createPrintService(input: $input) {
      id
      name
      description
      price
      available
    }
  }
`;

export const UPDATE_PRINT_SERVICE = gql`
  mutation UpdatePrintService($id: ID!, $input: UpdatePrintServiceInput!) {
    updatePrintService(id: $id, input: $input) {
      id
      name
      description
      price
      available
    }
  }
`;

export const DELETE_PRINT_SERVICE = gql`
  mutation DeletePrintService($id: ID!) {
    deletePrintService(id: $id)
  }
`;

export const GET_PRINT_REQUESTS = gql`
  query GetPrintRequests {
    printRequests {
      id
      studentId
      student {
        fullName
      }
      items {
        serviceId
        quantity
        priceAtRequest
        service {
          name
        }
      }
      status
      total
      comment
      createdAt
    }
  }
`;

export const CREATE_PRINT_REQUEST = gql`
  mutation CreatePrintRequest($input: CreatePrintRequestInput!) {
    createPrintRequest(input: $input) {
      id
      status
      total
    }
  }
`;

export const UPDATE_PRINT_REQUEST = gql`
  mutation UpdatePrintRequest($id: ID!, $input: UpdatePrintRequestInput!) {
    updatePrintRequest(id: $id, input: $input) {
      id
      status
      total
    }
  }
`;

export const DELETE_PRINT_REQUEST = gql`
  mutation DeletePrintRequest($id: ID!) {
    deletePrintRequest(id: $id)
  }
`;
