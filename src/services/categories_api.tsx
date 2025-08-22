// import axios from "axios";
import { type CategoriesRes } from "../models/responses/categories";
import { api } from './api'

export class CategoriesService {
  async getAllCategories() {
    const response = await api.get('/categories');
    const categories: CategoriesRes = response.data;
    return categories;
  }


  // async updateProduct(request:ProductReq){
  //   c
  // }
  
}