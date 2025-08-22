
import { 
  Package, 
  Home,
} from 'lucide-react';
import type { SidebarProps } from '../props/Sidebar';

function Sidebar(props:SidebarProps){
      const sidebar = [
        { id: 'excel', icon: Home, label: 'Excel', active: props.activeTab === 'excel' },
        { id: 'products', icon: Package, label: 'สินค้า', active: props.activeTab === 'products' },
        // { id: 'inventory', icon: BarChart3, label: 'คลังสินค้า', active: props.activeTab === 'inventory' },
        // { id: 'categories', icon: Grid3X3, label: 'ประเภทสินค้า', active: props.activeTab === 'categories' },
      ];
      return (
        <div className={`fixed left-0 top-0 h-full ${props.sidebarOpen ? 'w-72' : 'w-20'} bg-white/80 backdrop-blur-xl border-r border-purple-100/50 shadow-xl transition-all duration-300 z-40`}>
          <div className="p-6 border-b border-purple-100/50">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 via-purple-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <Package className="w-6 h-6 text-white" />
              </div>
              {props.sidebarOpen && (
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">Yonex</h1>
                  <p className="text-xs text-slate-500 font-medium">ระบบจัดการข้อมูลสินค้า</p>
                </div>
              )}
            </div>
          </div>
          <nav className="p-4 space-y-2">
            {sidebar.map((item) => (
              <button
                key={item.id}
                onClick={() => props.setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-200 group ${
                  item.active 
                    ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-lg shadow-purple-500/25' 
                    : 'text-slate-600 hover:bg-purple-50 hover:text-purple-600'
                }`}
              >
                <item.icon className={`w-5 h-5 ${item.active ? 'text-white' : 'group-hover:text-purple-600'}`} />
                {props.sidebarOpen && <span className="font-medium">{item.label}</span>}
              </button>
            ))}
          </nav>
        </div>
      );
  }


export default Sidebar;