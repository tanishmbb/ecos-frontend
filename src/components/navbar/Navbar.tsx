import { useLocation } from "react-router-dom"
import UserNavbar from "./UserNavbar"
import OrganizerNavbar from "./OrganizerNavbar"

export default function Navbar() {
  const { pathname } = useLocation()

  if (pathname.startsWith("/auth")) {
    return null
  }

  if (pathname.startsWith("/app/organizer")) {
    return <OrganizerNavbar />
  }

  return <UserNavbar />
}
