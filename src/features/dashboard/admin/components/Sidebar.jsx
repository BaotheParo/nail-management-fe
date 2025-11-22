import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { HouseIcon, UsersThreeIcon, ChartBarIcon, ClipboardTextIcon, CurrencyDollarIcon } from '@phosphor-icons/react'
import logo from '../../../../assets/group4.png'

const NavItem = ({ to, icon: Icon, label, end, onClick }) => {
  const commonClasses = ({ isActive }) =>
    `flex items-center gap-3 w-52 px-4 py-3 rounded-full justify-start cursor-pointer transition-colors ${
      isActive ? 'bg-indigo-600 text-white' : 'hover:bg-[#F1F3F4] text-gray-600'
    }`

  // Render a <button> if there's an onClick handler
  if (onClick) {
    return (
      <button
        onClick={onClick}
        className="flex items-center gap-3 w-52 px-4 py-3 rounded-full justify-start cursor-pointer transition-colors hover:bg-[#F1F3F4] text-gray-600"
      >
        <div className="flex items-center justify-center w-8 h-8 text-gray-500">
          <Icon size={18} weight="bold" />
        </div>
        <div className="text-sm font-medium">{label}</div>
      </button>
    )
  }

  return (
    <NavLink end={end} to={to} className={commonClasses}>
      {({ isActive }) => (
        <>
          <div className={`flex items-center justify-center w-8 h-8 ${isActive ? 'text-white' : 'text-gray-500'}`}>
            <Icon size={18} weight="bold" />
          </div>
          <div className="text-sm font-medium">{label}</div>
        </>
      )}
    </NavLink>
  )
}

export default function Sidebar() {
  const navigate = useNavigate()

  return (
    <aside className="fixed w-64 h-screen border-r-2 border-gray-200 bg-white flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-center py-6">
          <img src={logo} alt="logo" className="w-24 h-24 object-contain" />
        </div>

        <nav className="pl-6 flex flex-col gap-3">
          <div className="pt-13">
            <NavItem end={true} to="/admin/dashboard" icon={HouseIcon} label="Dashboard" />
          </div>
          <div className="py-0">
            <NavItem to="/admin/manage-users" icon={UsersThreeIcon} label="Manage Users" />
          </div>
          <div className="py-0">
            <NavItem to="/admin/reports" icon={ChartBarIcon} label="Reports" />
          </div>
          <div className="py-0">
            <NavItem to="/admin/warranty-report" icon={ClipboardTextIcon} label="Warranty Report" />
          </div>
          <div className="py-0">
            <NavItem to="/admin/bill" icon={CurrencyDollarIcon} label="Bill Of Charge" />
          </div>
        </nav>
      </div>
    </aside>
  )
}
