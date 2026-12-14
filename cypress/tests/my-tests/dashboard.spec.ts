describe('Dashboard', () => {

    beforeEach(()=>{
        cy.login('Heath93','s3cret')
    })

    afterEach(() => {
        cy.logOut()
    })

  it('HOME-001: Open dashboard after login', () => {
    // 1. είσαι στη σωστή σελίδα;
    // 2. φαίνονται τα βασικά στοιχεία του dashboard;
  })
})