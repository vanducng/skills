# Tests first (`--tdd`)

Load this for `--tdd`, or whenever the task says test-first or TDD. Adapted from mattpocock/skills `tdd` and obra/superpowers `test-driven-development` (credits in `tdd.LICENSE.txt` and `tdd-superpowers.LICENSE.txt`).

## One test at a time: red, watch it fail, green

1. Write one test for one behaviour, through the public interface. Name it for what the caller gets.
2. **Watch it fail.** Run it before writing any code. If you didn't watch the test fail, you don't know if it tests the right thing. It must fail on an assertion that says the behaviour is missing, not on an import error or a typo. A test that passes at once tests something that already works: change the test.
3. Write the least code that passes it, then run the **whole** suite. A test of yours that goes red means you fix the code, not the test.
4. Next behaviour: one test, then its code. Never all the tests first.

A bug fix starts with a test that reproduces the report, with the report's inputs.

## Mock only at system boundaries

- Mock what you don't control: a network or HTTP client, a payment or mail API, the clock, randomness, sometimes the database or filesystem. Pass the dependency in, and give the test a small fake.
- Don't mock your own classes, internal collaborators, or anything you control. A test that patches `Notifier.send` to check `send_many` tests the mock, not the code.
- When the repo's existing tests already mock their own methods, do not copy the habit into new tests.

## What the test may touch

- The public interface only: no calls to private helpers (`_normalize`), and no reads of internal state.
- The expected value comes from outside the code (a literal, a worked example or the spec), never recomputed the way the code does it.

## Report

Name the seam you tested, each red run (the failing assertion, one line), and the final green run (the suite's pass count).
