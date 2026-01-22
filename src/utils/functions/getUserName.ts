export const getUserName = (user: {
  first_name?: string | null;
  last_name?: string | null;
  username: string;
}) => {
  const fullName = `${user.first_name || ""} ${user.last_name || ""}`.trim();
  return fullName || user.username;
};
