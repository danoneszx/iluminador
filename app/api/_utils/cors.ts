import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

/**
 * CORS headers configuração
 * Por padrão, apenas requests do mesmo origin são permitidas
 */
export function corsHeaders(req: NextRequest) {
  const origin = req.headers.get('origin');
  
  // Whitelist de origins permitidas
  const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    ...(process.env.ALLOWED_ORIGINS?.split(',') || []),
  ];

  const isAllowed = allowedOrigins.includes(origin || '');

  return {
    'Access-Control-Allow-Origin': isAllowed ? (origin || '*') : '',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Max-Age': '86400',
  };
}

/**
 * Handle CORS preflight requests
 */
export function handleCorsOptions(req: NextRequest) {
  if (req.method === 'OPTIONS') {
    return new NextResponse(null, {
      status: 200,
      headers: corsHeaders(req),
    });
  }
  return null;
}

/**
 * Add CORS headers to response
 */
export function addCorsHeaders(response: NextResponse, req: NextRequest) {
  const headers = corsHeaders(req);
  Object.entries(headers).forEach(([key, value]) => {
    if (value) response.headers.set(key, value);
  });
  return response;
}
