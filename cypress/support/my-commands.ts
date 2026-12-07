Cypress.Commands.add("signUpForm", (firstName: string, lastName: string, username: string, password: string, validatePassword: string) => {

        cy.get('#firstName').type(firstName)
        cy.get('#lastName').type(lastName)
        cy.get('#username').type(username)
        cy.get('#password').type(password)
        cy.get('#confirmPassword').type(validatePassword)
        cy.get('[data-test="signup-submit"]').click()

});