<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ApiTokenMiddleware
{
    /**
     * Handle an incoming request.
     *
     * Verifies that the request includes a valid API token in the Authorization header.
     * The token is validated against the API_TOKEN defined in the .env file.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->header('Authorization');
        $validToken = config('services.api_token');

        if (!$token) {
            return response()->json([
                'success' => false,
                'message' => 'API token is required',
            ], 401);
        }

        // Support Bearer token format
        $token = str_replace('Bearer ', '', $token);

        if ($token !== $validToken) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid API token',
            ], 401);
        }

        return $next($request);
    }
}
