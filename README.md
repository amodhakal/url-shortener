# url-shortener

Testing how redis can improve performance.

## With two caches, L1 and L2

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
