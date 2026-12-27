const MAX_QUERY_LENGTH = 200;

export function withBoundedQuery(request: Request): Request {
  const url = new URL(request.url);
  const query = url.searchParams.get('query') ?? '';
  if (query.length <= MAX_QUERY_LENGTH) return request;
  url.searchParams.set('query', query.slice(0, MAX_QUERY_LENGTH));
  return new Request(url, request);
}
