import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';

import pool from './db.js';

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

  // READ: Get one product
  Query: {

    getProduct: async (_, { id }) => {

      const result = await pool.query(
        'SELECT * FROM products WHERE id = $1',
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      const product = result.rows[0];

      return {
        ...product,
        price: Number(product.price)
      };
    },

    // READ: Get all products
    getAllProducts: async () => {

      const result = await pool.query(
        'SELECT * FROM products ORDER BY id ASC'
      );

      return result.rows.map(product => ({
        ...product,
        price: Number(product.price)
      }));
    }

  },

  // CREATE, UPDATE, DELETE
  Mutation: {

    // CREATE: Add product
    addProduct: async (_, { name, price, category }) => {

      const result = await pool.query(
        `INSERT INTO products (name, price, category)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [name, price, category]
      );

      const product = result.rows[0];

      return {
        ...product,
        price: Number(product.price)
      };
    },

    // UPDATE: Update product
    updateProduct: async (_, { id, name, price, category }) => {

      const result = await pool.query(
        `UPDATE products
         SET name = $1, price = $2, category = $3
         WHERE id = $4
         RETURNING *`,
        [name, price, category, id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      const product = result.rows[0];

      return {
        ...product,
        price: Number(product.price)
      };
    },

    // DELETE: Delete product
    deleteProduct: async (_, { id }) => {

      const result = await pool.query(
        'DELETE FROM products WHERE id = $1 RETURNING id',
        [id]
      );

      return result.rowCount > 0;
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
    host: '0.0.0.0',
    port: Number(process.env.PORT) || 4000
  }
});

console.log(`GraphQL Server running at ${url}`);
