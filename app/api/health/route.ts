import { NextResponse } from 'next/server';
import { prisma } from '@/app/api/_utils/prisma';

export async function GET() {
  try {
    // Simple DB connectivity check
    await prisma.$queryRaw`SELECT 1`;
    
    return NextResponse.json({
      ok: true,
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        status: 'unhealthy',
        error: error instanceof Error ? error.message : 'unknown_error',
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}

