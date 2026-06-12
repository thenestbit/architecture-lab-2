import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { ApolloGateway, IntrospectAndCompose } from "@apollo/gateway";

const GATEWAY_DELAY_MS = 3000;
const port = 4000;

async function startGateway(): Promise<void> {
  const gateway = new ApolloGateway({
    supergraphSdl: new IntrospectAndCompose({
      subgraphs: [
        { name: "students", url: "http://localhost:4001/graphql" },
        { name: "print-services", url: "http://localhost:4002/graphql" },
        { name: "print-requests", url: "http://localhost:4003/graphql" },
      ],
    }),
  });

  const server = new ApolloServer({ gateway });

  const { url } = await startStandaloneServer(server, {
    listen: { port },
  });

  console.log(`Gateway ready at ${url}`);
}

setTimeout(() => {
  startGateway().catch((error) => {
    console.error("Failed to start gateway:", error);
    process.exit(1);
  });
}, GATEWAY_DELAY_MS);

console.log(
  `Waiting ${GATEWAY_DELAY_MS}ms for subgraph services before starting gateway...`
);
