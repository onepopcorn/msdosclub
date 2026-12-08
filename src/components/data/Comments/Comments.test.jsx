import { server, http, HttpResponse } from 'test-utils/mocks/server';
import { renderWithQueryClient as render, queryClient, screen, waitForElementToBeRemoved, within } from 'test-utils';
import Comments from './Comments';

// Clear TanStack Query cache after each test
const queryCache = queryClient.getQueryCache();
afterEach(() => queryCache.clear());

const endpoint = 'https://msdos.club/wp-json/wp/v2/comments';

test('Comments should render comments for given post ID', async () => {
  // Mock api response
  server.use(
    http.get(endpoint, async () => {
      const comments = require('../../../test-utils/__fixtures__/comments_single.json');

      return HttpResponse.json(comments)
    }),
  );

  render(<Comments postId={1} />);

  // show loader while comments are not loaded yet
  await waitForElementToBeRemoved(screen.queryByTestId('spinner'));

  // show comments & comment author after loading (lazy Comment chunk resolves after data)
  expect((await screen.findAllByRole('listitem')).length).toBe(1);
  screen.getByText(/gran episodio/i);
  screen.getByText(/museo de la informática/i);
});

test('Comments should show nested comments in order when needed', async () => {
  // Mock api response
  server.use(
    http.get(endpoint, async () => {
      const comments = require('../../../test-utils/__fixtures__/comments_nested.json');
      return HttpResponse.json(comments)
    }),
  );

  render(<Comments postId={1} />);

  // show loader while comments are not loaded yet
  await waitForElementToBeRemoved(screen.queryByTestId('spinner'));

  // show comments & comment author after loading
  const commentsList = await screen.findAllByRole('listitem');
  const firstComment = commentsList[0];
  const firstAnswer = commentsList[1];

  within(firstComment).getByText(/merino/i);
  within(firstAnswer).getByText(/vampirro/i);
});
