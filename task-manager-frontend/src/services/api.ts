import type { User, Task, CreateUserDTO, CreateTaskDTO, UpdateTaskDTO, ApiError } from '@/types';

const API_BASE_URL: string = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const API_TOKEN: string = import.meta.env.VITE_API_TOKEN || '';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface RequestConfig {
  method: HttpMethod;
  headers: HeadersInit;
  body?: string;
}

interface ApiErrorResponse {
  message: string;
  errors?: Record<string, string[]>;
}

// Laravel API response wrapper
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export class ApiException extends Error {
  public readonly statusCode: number;
  public readonly errors: Record<string, string[]> | undefined;

  constructor(message: string, statusCode: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiException';
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

class ApiService {
  private readonly baseUrl: string;
  private token: string;

  public constructor() {
    this.baseUrl = API_BASE_URL;
    this.token = API_TOKEN;
  }

  private getHeaders(withAuth: boolean = false): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (withAuth && this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  private async parseErrorResponse(response: Response): Promise<ApiErrorResponse> {
    try {
      const data: unknown = await response.json();
      if (this.isApiErrorResponse(data)) {
        return data;
      }
      return { message: `Error ${response.status}` };
    } catch {
      return { message: 'Error de conexión con el servidor' };
    }
  }

  private isApiErrorResponse(data: unknown): data is ApiErrorResponse {
    return (
      typeof data === 'object' &&
      data !== null &&
      'message' in data &&
      typeof (data as ApiErrorResponse).message === 'string'
    );
  }

  private isApiResponse<T>(data: unknown): data is ApiResponse<T> {
    return (
      typeof data === 'object' &&
      data !== null &&
      'success' in data &&
      'data' in data
    );
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const errorData: ApiErrorResponse = await this.parseErrorResponse(response);
      throw new ApiException(errorData.message, response.status, errorData.errors);
    }

    const json: unknown = await response.json();

    // Handle Laravel wrapped response {success: true, data: T}
    if (this.isApiResponse<T>(json)) {
      return json.data;
    }

    // Return raw response if not wrapped
    return json as T;
  }

  private async request<T>(
    endpoint: string,
    method: HttpMethod,
    withAuth: boolean = false,
    body?: Record<string, unknown>
  ): Promise<T> {
    const config: RequestConfig = {
      method,
      headers: this.getHeaders(withAuth),
    };

    if (body) {
      config.body = JSON.stringify(body);
    }

    const response: Response = await fetch(`${this.baseUrl}${endpoint}`, config);
    return this.handleResponse<T>(response);
  }

  public async getUsers(): Promise<User[]> {
    return this.request<User[]>('/users', 'GET');
  }

  public async createUser(data: CreateUserDTO): Promise<User> {
    return this.request<User>('/users', 'POST', false, data as unknown as Record<string, unknown>);
  }

  public async getUserTasks(userId: number): Promise<Task[]> {
    return this.request<Task[]>(`/users/${userId}/tasks`, 'GET');
  }

  public async createTask(data: CreateTaskDTO): Promise<Task> {
    return this.request<Task>('/tasks', 'POST', true, data as unknown as Record<string, unknown>);
  }

  public async updateTask(id: number, data: UpdateTaskDTO): Promise<Task> {
    return this.request<Task>(`/tasks/${id}`, 'PUT', true, data as unknown as Record<string, unknown>);
  }

  public async deleteTask(id: number): Promise<void> {
    const response: Response = await fetch(`${this.baseUrl}/tasks/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(true),
    });

    if (!response.ok) {
      const errorData: ApiErrorResponse = await this.parseErrorResponse(response);
      throw new ApiException(errorData.message, response.status, errorData.errors);
    }
  }

  public setToken(token: string): void {
    this.token = token;
  }

  public getToken(): string {
    return this.token;
  }
}

export const apiService: ApiService = new ApiService();
export default apiService;
export type { ApiError };
