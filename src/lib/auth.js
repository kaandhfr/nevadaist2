import Cookies from "js-cookie";

export function isLoggedIn() {
  const token = Cookies.get("token");
  return !!token;
}
