import { api } from './api'
import { type ProductsRes } from "../models/responses/products_res";
import { type ProductReq } from "../models/requests/product_update_req";
import type { CreateProductReq } from "../models/requests/product_create_req";


export class ProductsService {
  async getAllProducts() {
    const response = await api.get('/products');
    const products: ProductsRes = response.data;
    return products;
  }
  async updateProduct(request:ProductReq){
    console.log(request.id)

    const response = await api.put(`/products/${request.id}`,request)
    return response.data
  }
  async createProduct(request:CreateProductReq){

    const response = await api.post('/products',request);
    return response.data;
  }
  async deleteProduct(productId: number){
    console.log(productId);
    const response = await api.delete(`/products/${productId}`);
    return response.data;
  }

  async UploadFile(file:File){
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('https://csmsu.net:3443/cdn/proj65_badminton',formData)
    return response
  }
  
}