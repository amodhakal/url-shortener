# url-shortener

Testing how redis can improve performance. Also tested opencode and its capability.

## With two redis caches, L1 and L2

Total time: 7052ms

Shortening:

- Total: 100
- Success: 99
- Failed: 1
- Throughput: 75.11 URLs/sec

Redirects:

- Total: 9900
- Success: 9900
- Failed: 0
- Status codes: {"302":9900}
- Throughput: 1726.54 redirects/sec

## With 1 redis cache

Total time: 7009ms

Shortening:

- Total: 100
- Success: 99
- Failed: 1
- Throughput: 132.18 URLs/sec

Redirects:

- Total: 9900
- Success: 9900
- Failed: 0
- Status codes: {"302":9900}
- Throughput: 1581.47 redirects/sec

# No cache

Total time: 10245ms

Shortening:

- Total: 100
- Success: 99
- Failed: 1
- Throughput: 68.85 URLs/sec

Redirects:

- Total: 9900
- Success: 9900
- Failed: 0
- Status codes: {"302":9900}
- Throughput: 1124.11 redirects/sec
