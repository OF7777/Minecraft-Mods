import { NextResponse } from 'next/server';

const CURSEFORGE_BASE = 'https://api.curseforge.com/v1';

export async function GET(request, { params }) {
  try {
    const path = (await params).path?.join('/') || '';
    const { searchParams } = new URL(request.url);

    const url = new URL(`${CURSEFORGE_BASE}/${path}`);
    searchParams.forEach((value, key) => {
      url.searchParams.set(key, value);
    });

    const response = await fetch(url.toString(), {
      headers: {
        'x-api-key': process.env.CURSEFORGE_API_KEY,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: response.statusText }));
      return NextResponse.json({ error: error.message || 'Unknown error' }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data.data);
  } catch (error) {
    console.error('CurseForge API error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
