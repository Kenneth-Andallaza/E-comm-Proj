import { BarChart3, Boxes, ClipboardList, LayoutDashboard, ShoppingBag, Tags, Users } from 'lucide-react';

export const adminLinks = [
  { to: '/admin', label: 'Dashboard', description: 'Marketplace pulse', end: true, icon: LayoutDashboard },
  { to: '/admin/users', label: 'Users', description: 'Accounts and roles', icon: Users },
  { to: '/admin/products', label: 'Products', description: 'Marketplace catalog', icon: ShoppingBag },
  { to: '/admin/categories', label: 'Categories', description: 'Store departments', icon: Tags },
  { to: '/admin/orders', label: 'Orders', description: 'All transactions', icon: ClipboardList },
  { to: '/admin/inventory', label: 'Inventory', description: 'Stock oversight', icon: Boxes },
  { to: '/admin/reports', label: 'Reports', description: 'Sales performance', icon: BarChart3 }
];

