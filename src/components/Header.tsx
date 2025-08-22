
import { Menu, LogOut } from 'lucide-react';
import type { HeaderProps } from '../props/Header_prop';

function Header(props:HeaderProps){
  return (
    <header className="bg-white/80 backdrop-blur-xl border-b border-purple-100/50 px-8 py-6 sticky top-0 z-30">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => props.setSidebarOpen(!props.sidebarOpen)}
            className="p-2.5 hover:bg-purple-50 rounded-xl transition-colors"
          >
            <Menu className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-800 capitalize">{props.activeTab}</h2>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button onClick={props.onLogoutClick} className="w-10 h-10 bg-gradient-to-br cursor-pointer from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center hover:from-purple-600 hover:to-indigo-600 transition-all">
            <LogOut color='#fff'/>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;