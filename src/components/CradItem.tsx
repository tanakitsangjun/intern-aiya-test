import { Edit3, Trash2 } from "lucide-react";
import type { Datum } from "../models/responses/products_res";

function CardItem({ product, onEdit, onDelete }: { product: Datum; onEdit: (product: Datum) => void; onDelete : (product: Datum) => void}) {
    return (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-purple-100/50 shadow-lg hover:shadow-xl transition-all overflow-hidden group">
            <div className="aspect-square overflow-hidden">
              <img
                src={product.image_url || '/placeholder.jpg'}
                alt={product.namep}
                className="w-full h-full object-contain transition-transform duration-300"
              />
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-bold text-slate-800 text-lg leading-tight flex-1 mr-2 line-clamp-2">{product.namep}</h3>
                <div className="flex space-x-1 flex-shrink-0">
                  <button 
                    onClick={() => onEdit(product)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button onClick={() => onDelete(product)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <span className="inline-block px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full mb-3">
                ประเภทสินค้า: {product.namec}
              </span>
              <p className="text-2xl font-bold text-slate-900 mb-3">฿{product.price}</p>
              <div className="flex items-center justify-between">
                <span className={`text-sm font-semibold ${
                  product.amount > 20 ? 'text-green-600' : 
                  product.amount > 5 ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  สต็อก: {product.amount || 0}
                </span>
                <div className={`w-3 h-3 rounded-full ${
                  product.amount > 20 ? 'bg-green-400' : 
                  product.amount > 5 ? 'bg-yellow-400' : 'bg-red-400'
                }`}></div>
              </div>
            </div>
        </div>
    );
}

   
  

export default CardItem