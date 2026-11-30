describe('Registration', () => {

  beforeEach(()=>{
        cy.visit('/signup')
  })

    it('REG-EXTRA-001: All required fields show a validation message when left empty', () => {
        cy.get('#firstName').focus().blur()
        cy.get('#firstName-helper-text').should('be.visible').and('contain','First Name is required')
        cy.get('#lastName').focus().blur()
        cy.get('#lastName-helper-text').should('be.visible').and('contain','Last Name is required')
        cy.get('#username').focus().blur()
        cy.get('#username-helper-text').should('be.visible').and('contain','Username is required')
        cy.get('#password').focus().blur()
        cy.get('#password-helper-text').should('be.visible').and('contain','Enter your password')
        cy.get('#confirmPassword').focus().blur()
        cy.get('#confirmPassword-helper-text').should('be.visible').and('contain','Confirm your password')   
    })

    it('REG-001: Register with valid user information', () => {
        const username = `testuser_${Date.now()}`
        const password = 'test_!"£$'
        cy.get('#firstName').type('test_first_name')
        cy.get('#lastName').type('test_last_name')
        cy.get('#username').type(username)
        cy.get('#password').type(password)
        cy.get('#confirmPassword').type(password)
        cy.get('[data-test="signup-submit"]').click()
        cy.url().should('include', '/signin')
        cy.login(username,password)
        cy.get('[data-test="user-onboarding-dialog-content"]').should('be.visible')
        cy.get('[data-test="user-onboarding-dialog-title"]').should('be.visible').and('contain','Get Started with Real World App')   
        cy.get('[data-test="sidenav-username"]').should('be.visible').and('contain',username)
    })
    
})