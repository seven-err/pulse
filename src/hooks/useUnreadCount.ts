import { useInbox } from "./queries/usePulseQueries";

export function useUnreadCount() {
  const { data } = useInbox("unread");
  if (!data || data.needsDepartment) return 0;
  return data.letters.length;
}
