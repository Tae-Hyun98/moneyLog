import { LogOut } from "lucide-react";

export function Logout() {
  return (
    <form action="/logout" method="post">
      <button type="submit" className="icon relative" aria-label="로그아웃">
        <LogOut size={18}/>
        <span aria-hidden="true" className="icon-tooltip">로그아웃</span>
      </button>
    </form>
  );
}
