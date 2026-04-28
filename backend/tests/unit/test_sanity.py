pytest = __import__("pytest")


@pytest.mark.unit
def test_unit_sanity_math():
    assert 2 + 2 == 4
