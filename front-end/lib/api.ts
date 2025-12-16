const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

interface LoginResponse {
  access_token: string;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  photo?: File;
}

interface UpdateUserData {
  name?: string;
  email?: string;
  photo?: File;
}

interface User {
  id: string;
  name: string;
  email: string;
  photoUrl?: string;
  items: Item[];
  role: "USER" | "ADMIN";
}

interface Item {
  id: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  creatorId: string;
  collectedById?: string;
}

class ApiClient {
  private getAuthHeader(): HeadersInit {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async login(email: string, password: string): Promise<string> {
    const response = await fetch(`${API_URL}/user/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Login failed");
    }

    const data: LoginResponse = await response.json();
    localStorage.setItem("token", data.access_token);
    // Salvar também em cookies para o middleware
    document.cookie = `token=${data.access_token}; path=/; max-age=${
      60 * 60 * 24 * 7
    }`; // 7 dias
    return data.access_token;
  }

  async register(data: RegisterData): Promise<string> {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("email", data.email);
    formData.append("password", data.password);
    if (data.photo) {
      formData.append("photo", data.photo);
    }

    const response = await fetch(`${API_URL}/user/register`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Registration failed");
    }

    const result: LoginResponse = await response.json();
    localStorage.setItem("token", result.access_token);
    // Salvar também em cookies para o middleware
    document.cookie = `token=${result.access_token}; path=/; max-age=${
      60 * 60 * 24 * 7
    }`; // 7 dias
    return result.access_token;
  }

  async getCurrentUser(): Promise<User> {
    const response = await fetch(`${API_URL}/user`, {
      headers: this.getAuthHeader(),
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Failed to fetch user");
    }

    return response.json();
  }

  async updateUser(data: UpdateUserData): Promise<User> {
    const formData = new FormData();
    if (data.name) formData.append("name", data.name);
    if (data.email) formData.append("email", data.email);
    if (data.photo) formData.append("photo", data.photo);

    const response = await fetch(`${API_URL}/user`, {
      method: "PUT",
      headers: this.getAuthHeader(),
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Update failed");
    }

    return response.json();
  }

  async deleteUser(): Promise<void> {
    const response = await fetch(`${API_URL}/user`, {
      method: "DELETE",
      headers: this.getAuthHeader(),
    });

    if (!response.ok) {
      throw new Error("Failed to delete user");
    }

    localStorage.removeItem("token");
    document.cookie = "token=; path=/; max-age=0"; // Remove cookie
  }

  async getNearbyItems(
    latitude: number,
    longitude: number
  ): Promise<{ items: Item[] }> {
    const response = await fetch(
      `${API_URL}/item/nearby?latitude=${latitude}&longitude=${longitude}`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch items");
    }

    return response.json();
  }

  async createItem(data: {
    name: string;
    description: string;
    latitude: number;
    longitude: number;
  }): Promise<Item> {
    const response = await fetch(`${API_URL}/item`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...this.getAuthHeader(),
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to create item");
    }

    return response.json();
  }

  async updateItem(
    id: string,
    data: {
      name?: string;
      description?: string;
      latitude?: number;
      longitude?: number;
    }
  ): Promise<Item> {
    const response = await fetch(`${API_URL}/item/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...this.getAuthHeader(),
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to update item");
    }

    return response.json();
  }

  async deleteItem(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/item/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeader(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to delete item");
    }
  }

  async getItem(id: string): Promise<Item> {
    const response = await fetch(`${API_URL}/item/${id}`, {
      headers: this.getAuthHeader(),
    });

    console.log(response);
    if (!response.ok) {
      throw new Error("Failed to fetch item");
    }

    return response.json();
  }

  async getAllItems(
    page: number = 1,
    pageLength?: number
  ): Promise<{
    items: Item[];
    total: number;
    page: number;
    pageLength: number;
  }> {
    const url = pageLength
      ? `${API_URL}/item/page/${page}?pageLength=${pageLength}`
      : `${API_URL}/item/page/${page}`;

    const response = await fetch(url, {
      headers: this.getAuthHeader(),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch items");
    }

    return response.json();
  }

  async collectItem(
    itemId: string,
    userLatitude: number,
    userLongitude: number
  ): Promise<void> {
    const response = await fetch(`${API_URL}/user/collect-item`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...this.getAuthHeader(),
      },
      body: JSON.stringify({ itemId, userLatitude, userLongitude }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to collect item");
    }
  }

  logout(): void {
    localStorage.removeItem("token");
    document.cookie = "token=; path=/; max-age=0"; // Remove cookie
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem("token");
  }

  async getUserRole(): Promise<"USER" | "ADMIN" | null> {
    try {
      const user = await this.getCurrentUser();
      return user.role;
    } catch {
      return null;
    }
  }
}

export const api = new ApiClient();
export type { User, Item, RegisterData, UpdateUserData };
