import { User, NotificationType, Transaction, BankAccount } from "../../../src/models";

describe('Dashboard', () => {
    
    const username = 'Heath93'
    const password = 's3cret'

    beforeEach(()=>{
        cy.task("db:seed");
        cy.login(username,password)
    })

  it('HOME-001: Open dashboard after login', () => {
    cy.location("pathname").should("equal", "/")
    cy.database("find", "users", { username }).then((user: User) => {
      cy.get('[data-test="sidenav-user-full-name"]').should('be.visible').and('contain', user.firstName)
      cy.get('[data-test="sidenav-username"]').should('be.visible').and('contain', user.username)
    })
    cy.get('[data-test="sidenav-user-balance"]').should('be.visible')
  })
})
