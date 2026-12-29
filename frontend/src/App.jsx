
import { useState } from 'react';
import { gql } from '@apollo/client';
import { useQuery, useMutation } from '@apollo/client/react';

// ========================================
// GRAPHQL QUERY
// ========================================

const GET_PRODUCTS = gql`
  query GetAllProducts {
    getAllProducts {
      id
      name
      price
      category
    }
  }
`;

// ========================================
// ADD PRODUCT MUTATION
// ========================================

const ADD_PRODUCT = gql`
  mutation AddProduct(
    $name: String!
    $price: Float!
    $category: String!
  ) {
    addProduct(
      name: $name
      price: $price
      category: $category
    ) {
      id
      name
      price
      category
    }
  }
`;

// ========================================
// UPDATE PRODUCT MUTATION
// ========================================

const UPDATE_PRODUCT = gql`
  mutation UpdateProduct(
    $id: ID!
    $name: String!
    $price: Float!
    $category: String!
  ) {
    updateProduct(
      id: $id
      name: $name
      price: $price
      category: $category
    ) {
      id
      name
      price
      category
    }
  }
`;

// ========================================
// DELETE PRODUCT MUTATION
// ========================================

const DELETE_PRODUCT = gql`
  mutation DeleteProduct($id: ID!) {
    deleteProduct(id: $id)
  }
`;

// ========================================
// MAIN COMPONENT
// ========================================

function App() {

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [editId, setEditId] = useState(null);

  // Fetch products
  const { loading, error, data } = useQuery(GET_PRODUCTS);

  // Add product
  const [addProduct] = useMutation(ADD_PRODUCT, {
    refetchQueries: [{ query: GET_PRODUCTS }]
  });

  // Update product
  const [updateProduct] = useMutation(UPDATE_PRODUCT, {
    refetchQueries: [{ query: GET_PRODUCTS }]
  });

  // Delete product
  const [deleteProduct] = useMutation(DELETE_PRODUCT, {
    refetchQueries: [{ query: GET_PRODUCTS }]
  });

  // ========================================
  // ADD / UPDATE PRODUCT
  // ========================================

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      if (editId !== null) {

        await updateProduct({
          variables: {
            id: editId,
            name,
            price: Number(price),
            category
          }
        });

        alert('Product updated successfully!');

      } else {

        await addProduct({
          variables: {
            name,
            price: Number(price),
            category
          }
        });

        alert('Product added successfully!');

      }

      resetForm();

    } catch (err) {

      alert(err.message);

    }
  };

  // ========================================
  // EDIT PRODUCT
  // ========================================

  const handleEdit = (product) => {

    setEditId(product.id);
    setName(product.name);
    setPrice(String(product.price));
    setCategory(product.category);

  };

  // ========================================
  // DELETE PRODUCT
  // ========================================

  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      'Are you sure you want to delete this product?'
    );

    if (!confirmDelete) return;

    try {

      const result = await deleteProduct({
        variables: { id }
      });

      if (result.data.deleteProduct) {
        alert('Product deleted successfully!');
      } else {
        alert('Product not found!');
      }

    } catch (err) {

      alert(err.message);

    }
  };

  // ========================================
  // RESET FORM
  // ========================================

  const resetForm = () => {

    setName('');
    setPrice('');
    setCategory('');
    setEditId(null);

  };

  // ========================================
  // LOADING AND ERROR
  // ========================================

  if (loading) {
    return <h2 className="status">Loading products...</h2>;
  }

  if (error) {
    return <h2 className="status">Error: {error.message}</h2>;
  }

  // ========================================
  // FRONTEND UI
  // ========================================

  return (

    <div className="container">

      <h1>E-commerce Product Management</h1>

      {/* PRODUCT FORM */}

      <div className="form-container">

        <h2>
          {editId !== null ? 'Edit Product' : 'Add New Product'}
        </h2>

        <form onSubmit={handleSubmit}>

          <input
            type="text"
            placeholder="Product Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="number"
            placeholder="Product Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            min="0"
            step="any"
            required
          />

          <input
            type="text"
            placeholder="Product Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          />

          <button type="submit" className="add-btn">
            {editId !== null ? 'Update Product' : 'Add Product'}
          </button>

          {editId !== null && (

            <button
              type="button"
              className="cancel-btn"
              onClick={resetForm}
            >
              Cancel
            </button>

          )}

        </form>

      </div>

      {/* PRODUCT TABLE */}

      <div className="table-section">

        <h2>Product List</h2>

        <div className="table-container">

          <table>

            <thead>
              <tr>
                <th>ID</th>
                <th>Product Name</th>
                <th>Price</th>
                <th>Category</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {data.getAllProducts.length === 0 ? (

                <tr>
                  <td colSpan="5" className="empty">
                    No products available.
                  </td>
                </tr>

              ) : (

                data.getAllProducts.map((product) => (

                  <tr key={product.id}>

                    <td>{product.id}</td>

                    <td>{product.name}</td>

                    <td>
                      ₹{product.price.toLocaleString('en-IN')}
                    </td>

                    <td>{product.category}</td>

                    <td>

                      <button
                        className="edit-btn"
                        onClick={() => handleEdit(product)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(product.id)}
                      >
                        Delete
                      </button>

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>

  );
}

export default App;
