// Read a Relay URL list on stdin. Hash the newline-delimited expansion in order.
// Build with Apple clang. No intermediate URL lists are written to disk.
#include <CommonCrypto/CommonDigest.h>
#include <stdint.h>
#include <stdio.h>
#include <string.h>

static unsigned char buffer[1 << 20];
int main(void) {
  CC_SHA256_CTX digest;
  CC_SHA256_Init(&digest);
  char suffix[100][16], line[512];
  int width[100];
  for (int i = 0; i < 100; i++)
    width[i] = snprintf(suffix[i], sizeof(suffix[i]), "&cue=%d\n", i+1);
  size_t used = 0;
  uint64_t bytes = 0, count = 0;
  while (fgets(line, sizeof(line), stdin)) {
    size_t len = strlen(line);
    if (!len || line[len-1]!='\n' || strncmp(line, "/relay/?bank=", 13) ||
        strstr(line, "&cue=") || !strstr(line, "&take=")) return 2;
    --len;
    if (used + 100*(len+16) > sizeof(buffer)) {
      CC_SHA256_Update(&digest, buffer, (CC_LONG)used);
      bytes += used;
      used = 0;
    }
    for (int i = 0; i < 100; i++) {
      memcpy(buffer + used, line, len);
      used += len;
      memcpy(buffer + used, suffix[i], width[i]);
      used += width[i];
      count++;
    }
  }
  if (ferror(stdin)) return 3;
  CC_SHA256_Update(&digest, buffer, (CC_LONG)used);
  unsigned char hash[CC_SHA256_DIGEST_LENGTH];
  CC_SHA256_Final(hash, &digest);
  printf("%llu %llu ", (unsigned long long)count, (unsigned long long)(bytes+used));
  for (size_t i=0; i<sizeof(hash); i++) printf("%02x",hash[i]);
  putchar('\n');
  return 0;
}
