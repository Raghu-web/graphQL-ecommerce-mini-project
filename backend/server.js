import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';

// Initial product data
let products = [
  {
    id: "1",
    name: "Laptop",
    price: 55000,
    category: "Electronics"
  },
  {
    id: "2",
    name: "Mobile",
    price: 25000,
    category: "Electronics"
  },
  {
    id: "3",
    name: "Headphones",
    price: 2000,
    category: "Accessories"
  },
  {
    id: "4",
    name: "Keyboard",
    price: 1500,
    category: "Accessories"
  }
];

// GraphQL Schema
const typeDefs = `#graphql

  type Product {
    id: ID!
    name: String!
    price: Float!
    category: String!
  }

  type Query {
    getProduct(id: ID!): Product
    getAllProducts: [Product!]!
  }

  type Mutation {

    addProduct(
      name: String!
      price: Float!
      category: String!
    ): Product!

    updateProduct(
      id: ID!
      name: String!
      price: Float!
      category: String!
    ): Product

    deleteProduct(id: ID!): Boolean!
  }

`;

// Resolvers
const resolvers = {

  // Query operations
  Query: {

    // Get one product
    getProduct: (_, { id }) => {
      return products.find(product => product.id === id) || null;
    },

    // Get all products
    getAllProducts: () => {
      return products;
    }

  },

  // Mutation operations
  Mutation: {

    // Add product
    addProduct: (_, { name, price, category }) => {

      const newProduct = {
        id: String(Date.now()),
        name,
        price,
        category
      };

      products.push(newProduct);

      return newProduct;
    },

    // Update product
    updateProduct: (_, { id, name, price, category }) => {

      const product = products.find(product => product.id === id);

      if (!product) {
        return null;
      }

      product.name = name;
      product.price = price;
      product.category = category;

      return product;
    },

    // Delete product
    deleteProduct: (_, { id }) => {

      const initialLength = products.length;

      products = products.filter(product => product.id !== id);

      return products.length < initialLength;
    }

  }

};

// Create Apollo Server
const server = new ApolloServer({
  typeDefs,
  resolvers
});

// Start Server
const { url } = await startStandaloneServer(server, {
  listen: {
    port: 4000
  }
});

console.log(`GraphQL Server running at ${url}`);
