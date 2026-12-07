Cypress.Commands.add("signUpForm", (firstName: string, lastName: string, username: string, password: string) => {

        cy.get('#firstName').type(firstName)
        cy.get('#lastName').type(lastName)
        cy.get('#username').type(username)
        cy.get('#password').type(password)
        cy.get('#confirmPassword').type(password)
        cy.get('[data-test="signup-submit"]').click()

});