import { LogOut } from "lucide-react";

export function Logout() {
  return (
    <form action="/logout" method="post">
      <button type="submit" className="icon" aria-label="로그아웃" title="로그아웃">
        <LogOut size={18}/>
      </button>
    </form>
  );
}
