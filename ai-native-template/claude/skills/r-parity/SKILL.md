---
name: r-parity
description: "Port finished Python behaviour to R with renv, testthat and styler so both give the same results. Use only after the Python build passes, for packages marked for R."
---

# R parity

Python is built and proven first. R matches it; it doesn't redesign it.

## Setup

- Dependencies in `renv`: `renv::install("<pkg>")`, then `renv::snapshot()`
  (`renv.lock` must be in the package's owned files).
- Tests in `tests/testthat/test-<topic>.R`, run with
  `Rscript -e 'testthat::test_dir("tests/testthat")'`. `scripts/check.sh` runs
  them when that folder exists.
- Format with `styler::style_file()`; the format hook does it if styler is installed.

## Steps

1. **List the Python behaviours** to port: function, inputs, outputs, edge
   cases, from the Python tests.
2. **Write the same tests in testthat first,** same cases and expected values,
   and see them fail.
3. **Port,** using the closest idiomatic R (tidymodels recipes for
   preprocessing, so fitting stays inside the training fold).
4. **Parity test:** run both on the same small fixture (a CSV in `tests/fixtures/`)
   and compare outputs with a tolerance (`expect_equal(..., tolerance = 1e-8)`).

## Watch for

- 1-based indexing; `NA` vs `NaN` vs `NULL`; factor levels vs strings.
- Different RNGs: the same seed doesn't give the same numbers in R and Python.
  Compare deterministic outputs, or statistics with a tolerance.
- Default differences: quantile types, standard deviation (`n-1`), rounding.

Report any behaviour that can't match exactly under _Deviations_.
