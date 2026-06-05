const EXPIRATION_TIME = 60 * 60 * 1000; // 1 hour in milliseconds

export const setAuthData = (token, user) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
  localStorage.setItem("lastActivity", Date.now().toString());
};

export const clearAuthData = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("lastActivity");
};

export const updateActivity = () => {
  if (localStorage.getItem("token")) {
    localStorage.setItem("lastActivity", Date.now().toString());
  }
};

export const checkAuthStatus = () => {
  const token = localStorage.getItem("token");
  const lastActivity = localStorage.getItem("lastActivity");

  if (!token || !lastActivity) {
    return false;
  }

  const timePassed = Date.now() - parseInt(lastActivity, 10);
  
  if (timePassed > EXPIRATION_TIME) {
    clearAuthData();
    return false;
  }
  
  // If still valid, update activity
  updateActivity();
  return true;
};

export const getToken = () => {
  if (checkAuthStatus()) {
    return localStorage.getItem("token");
  }
  return null;
};

export const getUser = () => {
  if (checkAuthStatus()) {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  }
  return null;
};
