import {useQuery} from '@tanstack/react-query'
import { ProductsService } from '../services/product_api';
import type { Datum, ProductsRes } from '../models/responses/products_res';
import {   Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import EditProductModal from '../components/dialog/EditProduct';
import CreateProductModal from '../components/dialog/CreateProduct';
import DeleteProductModal from '../components/dialog/DeleteProduct';
import { CategoriesService } from '../services/categories_api';
import type { CategoriesRes } from '../models/responses/categories';
import ProductsTable from '../components/ProductsTable';
import CardItem from '../components/CradItem';
import Loading from '../components/Loading';



function Products(){
    const products_service = new ProductsService();
    const categories_service = new CategoriesService();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isCreateModalOpen, setCreateModalOpen] = useState(false);
    const [isDeleteModalOpen,setDeleteModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Datum | null>(null);
    const [selectedCategoryId, setSelectedCategoryId] = useState<number | 'all'>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
    const {isPending, error, data} = useQuery<ProductsRes>({ 
        queryKey: ['products'], 
        queryFn: products_service.getAllProducts
    })
    const { isPending: isCategoriesPending, error: categoriesError, data: categoriesData } = useQuery<CategoriesRes>({
        queryKey: ['categories'],
        queryFn: categories_service.getAllCategories
    })

    const filteredProducts = useMemo(() => {
        if (!data?.result) return [] as Datum[]
        const byCategory = selectedCategoryId === 'all' 
            ? data.result 
            : data.result.filter(p => p.category_id === selectedCategoryId)
        const query = searchQuery.trim().toLowerCase()
        if (!query) return byCategory
        return byCategory.filter(p => (p.namep || '').toLowerCase().includes(query))
    }, [data?.result, selectedCategoryId, searchQuery])

    const handleAddProduct = () => {
        setCreateModalOpen(true); 
    };
    const handleEdit = (product: Datum) => {
        setSelectedProduct(product);
        setIsEditModalOpen(true);
      };

    const hadleDeleteProduct = (product: Datum) =>{
        // console.log(product.product_id)
        setSelectedProduct(product)
        setDeleteModalOpen(true)
    }

    if(error){
        console.log(error) 
        return <div>Error </div>
    }
    if(isPending) return <Loading />
    if (!data?.result || data.result.length === 0) {
        return <div className="text-center text-gray-500 py-8">No products found</div>
    }
    return (
        <div className="space-y-10">
          {/* Search and Filters */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-purple-100/50 shadow-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">ค้นหาชื่อสินค้า</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Search className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="พิมพ์เพื่อค้นหา เช่น Yonex..."
                    className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                  />
                </div>
              </div>
              <div className="md:col-span-1">
                <label className="block text-sm font-medium text-slate-700 mb-1">กรองตามประเภทสินค้า</label>
                <select
                  value={selectedCategoryId}
                  onChange={(e) => {
                    const val = e.target.value
                    setSelectedCategoryId(val === 'all' ? 'all' : Number(val))
                  }}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                  disabled={isCategoriesPending}
                >
                  <option value="all">ทั้งหมด</option>
                  {!isCategoriesPending && !categoriesError && categoriesData?.result?.map((c) => (
                    <option key={c.id} value={c.id}>{c.namec}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
    
          <div className="flex items-center justify-start gap-2">
            <span className="text-sm ml-6 text-slate-600">แสดงผลแบบ:</span>
            <div className="inline-flex bg-white rounded-xl border border-slate-200 overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 text-sm ${viewMode === 'grid' ? 'bg-purple-600 text-white' : 'text-slate-700 hover:bg-slate-50'}`}
              >
                กล่อง
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`px-3 py-1.5 text-sm ${viewMode === 'table' ? 'bg-purple-600 text-white' : 'text-slate-700 hover:bg-slate-50'}`}
              >
                ตาราง
              </button>
            </div>
          </div>
               
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <CardItem key={product.id} product={product} onDelete={hadleDeleteProduct} onEdit={handleEdit} />
              ))}
            </div>
          ) : (
            <ProductsTable products={filteredProducts} onEdit={handleEdit} onDelete={hadleDeleteProduct} />
          )}
          <button
            onClick={handleAddProduct}
            className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full shadow-2xl hover:shadow-3xl hover:from-purple-700 hover:to-indigo-700 transition-all duration-300 transform hover:scale-110 z-40 flex items-center justify-center"
            aria-label="เพิ่มสินค้าใหม่"
          >
            <Plus className="w-8 h-8" />
          </button>
          {isCreateModalOpen && (
            <CreateProductModal 
              isOpen={isCreateModalOpen} 
              onClose={() => setCreateModalOpen(false)}
            />
          )}
          {isEditModalOpen && selectedProduct && (
            <EditProductModal 
              product={selectedProduct} 
              isOpen={isEditModalOpen} 
              onClose={() => setIsEditModalOpen(false)}
            />
          )}
          {isDeleteModalOpen && selectedProduct && (
            <DeleteProductModal
              productId={selectedProduct.product_id}
              productName={selectedProduct.namep}
              isOpen={isDeleteModalOpen}
              onClose={() => setDeleteModalOpen(false)}
            />
          )}
        </div>
        
    );
}

   
  

export default Products