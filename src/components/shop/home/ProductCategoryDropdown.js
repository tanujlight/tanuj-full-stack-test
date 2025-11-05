import React, { Fragment, useContext, useState, useEffect } from "react";
import { useHistory } from "react-router-dom";
import { HomeContext } from "./index";
import { getAllCategory } from "../../admin/categories/FetchApi";
import { getAllProduct, productByPrice, productBySearch } from "../../admin/products/FetchApi";
import "./style.css";

const apiURL = process.env.REACT_APP_API_URL;

const CategoryList = () => {
  const history = useHistory();
  const { data } = useContext(HomeContext);
  const [categories, setCategories] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      let responseData = await getAllCategory();
      if (responseData && responseData.Categories) {
        setCategories(responseData.Categories);
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className={`${data.categoryListDropdown ? "" : "hidden"} my-4`}>
      <hr />
      <div className="py-1 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {categories && categories.length > 0 ? (
          categories.map((item, index) => {
            return (
              <Fragment key={index}>
                <div
                  onClick={(e) =>
                    history.push(`/products/category/${item._id}`)
                  }
                  className="col-span-1 m-2 flex flex-col items-center justify-center space-y-2 cursor-pointer"
                >
                  <img
                    src={`${apiURL}/uploads/categories/${item.cImage}`}
                    alt="pic"
                  />
                  <div className="font-medium">{item.cName}</div>
                </div>
              </Fragment>
            );
          })
        ) : (
          <div className="text-xl text-center my-4">No Category</div>
        )}
      </div>
    </div>
  );
};

const FilterSearchCombined = () => {
  const { data, dispatch } = useContext(HomeContext);
  const [maxPrice, setMaxPrice] = useState(1000);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");

  const handleSearch = async () => {
    dispatch({ type: "loading", payload: true });
    try {
      const responseData = await productBySearch({
        title: title.trim(),
        description: category.trim(),
        maxPrice: maxPrice.toString(),
      });

      if (responseData && responseData.success && responseData.items) {
        // Convert items to Products format for compatibility
        const products = responseData.items.map((item) => ({
          _id: item._id || item.id,
          pName: item.pName || item.title,
          pDescription: item.pDescription || "",
          pPrice: item.pPrice || item.price,
          pImages: item.pImages || [],
          pCategory: item.pCategory || null,
          pRatingsReviews: item.pRatingsReviews || [],
          pQuantity: item.pQuantity || 0,
          pOffer: item.pOffer || null,
          pStatus: item.pStatus || "active",
        }));
        dispatch({ type: "setProducts", payload: products });
        dispatch({ type: "loading", payload: false });
      } else {
        dispatch({ type: "loading", payload: false });
        console.error("Search failed:", responseData);
      }
    } catch (error) {
      dispatch({ type: "loading", payload: false });
      console.error("Search error:", error);
      if (error.response && error.response.data && error.response.data.error) {
        alert(error.response.data.error);
      }
    }
  };

  const handleReset = async () => {
    setTitle("");
    setCategory("");
    setMaxPrice(1000);
    try {
      let responseData = await getAllProduct();
      if (responseData && responseData.Products) {
        dispatch({ type: "setProducts", payload: responseData.Products });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const closeFilterSearchBar = () => {
    handleReset();
    dispatch({ type: "filterSearchDropdown", payload: !data.filterSearchDropdown });
  };

  return (
    <div className={`${data.filterSearchDropdown ? "" : "hidden"} my-4`}>
      <hr />
      <div className="w-full flex flex-col space-y-4">
        {/* Price Filter */}
        <div className="flex flex-col space-y-2">
          <div className="font-medium py-2">Filter by price</div>
          <div className="flex flex-col space-y-2 w-full lg:w-2/4">
            <label htmlFor="maxPrice" className="text-sm">
              Price (between 0 and 1000$):{" "}
              <span className="font-semibold text-yellow-700">${maxPrice}</span>
            </label>
            <input
              value={maxPrice}
              className="slider"
              type="range"
              id="maxPrice"
              min="0"
              max="1000"
              step="10"
              onChange={(e) => setMaxPrice(parseInt(e.target.value))}
            />
          </div>
        </div>

        {/* Search Inputs */}
        <div className="flex flex-col space-y-3">
          <div className="font-medium py-2">Search products</div>
          <div className="flex flex-col space-y-3 md:flex-row md:space-x-3 md:space-y-0">
            {/* Title Search Input */}
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-4 text-xl py-4 focus:outline-none border border-gray-300 rounded"
              type="text"
              placeholder="Search by title..."
            />
            {/* Category Search Input */}
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-4 text-xl py-4 focus:outline-none border border-gray-300 rounded"
              type="text"
              placeholder="Search by category..."
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center pt-2">
          <div className="flex space-x-3">
            <button
              onClick={handleSearch}
              className="px-6 py-2 bg-yellow-700 text-white rounded hover:bg-yellow-800 focus:outline-none"
            >
              Search
            </button>
            <button
              onClick={handleReset}
              className="px-6 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 focus:outline-none"
            >
              Reset
            </button>
          </div>
          <div onClick={(e) => closeFilterSearchBar()} className="cursor-pointer">
            <svg
              className="w-8 h-8 text-gray-700 hover:bg-gray-200 rounded-full p-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

const ProductCategoryDropdown = (props) => {
  return (
    <Fragment>
      <CategoryList />
      <FilterSearchCombined />
    </Fragment>
  );
};

export default ProductCategoryDropdown;
