/**
 * Minimal test function to verify Netlify setup
 */

export default async (req: Request) => {
  return new Response(JSON.stringify({ 
    success: true,
    message: 'Test function works!',
    timestamp: new Date().toISOString()
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};

