# A fake test suite with long output, for demonstrating ctx-filter.
# ctx-filter wraps any command containing `make test`.
#
#   make test           2,000 passing lines, one failure near the middle
#   make test FAIL=0    the same run, all passing
#   make test N=200     a shorter run

N ?= 2000
FAIL ?= 1

.PHONY: test
test:
	@i=1; while [ $$i -le $(N) ]; do \
	  printf 'tests/test_orders.py::test_case_%04d PASSED                         [%3d%%]\n' $$i $$(( i * 100 / $(N) )); \
	  if [ "$(FAIL)" = "1" ] && [ $$i -eq $$(( $(N) / 2 )) ]; then \
	    printf 'tests/test_orders.py::test_refund_rounding FAILED\n'; \
	    printf '    def test_refund_rounding():\n'; \
	    printf '        order = Order(total=Decimal("10.005"))\n'; \
	    printf '>       assert order.refund() == Decimal("10.01")\n'; \
	    printf 'E       AssertionError: assert Decimal("10.00") == Decimal("10.01")\n'; \
	    printf 'tests/test_orders.py:142: AssertionError\n'; \
	  fi; \
	  i=$$(( i + 1 )); \
	done; \
	if [ "$(FAIL)" = "1" ]; then \
	  printf '=========== 1 failed, %d passed in 3.21s ===========\n' $$(( $(N) - 1 )); exit 1; \
	else \
	  printf '=========== %d passed in 3.21s ===========\n' $(N); \
	fi
