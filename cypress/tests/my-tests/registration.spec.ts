describe('Registration', () => {

  beforeEach(()=>{
        cy.visit('/signup')
        cy.task("db:seed");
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

    it.only('REG-001: Register with valid user information', () => {
        
        const username = `testuser_${Date.now()}`
        const password = 'test_!"£$'
        const bankName = 'test_01'
        cy.signUpForm('test_first_name','test_last_name', username , password)
        cy.url().should('include', '/signin')
        cy.login(username,password)
        cy.get('[data-test="user-onboarding-dialog-content"]').should('be.visible')
        cy.get('[data-test="user-onboarding-dialog-title"]').should('be.visible').and('contain','Get Started with Real World App')   
        cy.get('[data-test="sidenav-username"]').should('be.visible').and('contain',username)
        cy.get('[data-test="user-onboarding-next"]').click()
        cy.get('[data-test="user-onboarding-dialog-title"]').should('be.visible')
        cy.get('#bankaccount-bankName-input').type(bankName)
        cy.get('#bankaccount-routingNumber-input').type('111000038')
        cy.get('#bankaccount-accountNumber-input').type('160110125011')
        cy.get('[data-test="bankaccount-submit"]').click()
        cy.get('[data-test="user-onboarding-dialog-title"]').should('be.visible').and('contain','Finished')
        cy.get('[data-test="user-onboarding-next"]').click()
        cy.get('[data-test="sidenav-bankaccounts"]').click()
        cy.url().should('include','/bankaccounts')
        cy.get('[data-test="bankaccount-list"]').should('contain', bankName)
    })

    it('REG-002: Register with empty first name', () => {
        
        const password = 'test_!"£$'
        
        cy.get('#firstName').focus().blur()
        cy.get('#firstName-helper-text').should('be.visible').and('contain','First Name is required')
        cy.get('#lastName').type('lastName')
        cy.get('#username').type('username')
        cy.get('#password').type(password)
        cy.get('#confirmPassword').type(password)
        cy.get('[data-test="signup-submit"]').should('be.disabled')
    })

    it('REG-003: Register with empty last name', () => {
        
        const password = 'test_!"£$'
        
        cy.get('#firstName').type('first_name')
        cy.get('#lastName').focus().blur()
        cy.get('#lastName-helper-text').should('be.visible').and('contain','Last Name is required')
        cy.get('#username').type('username')
        cy.get('#password').type(password)
        cy.get('#confirmPassword').type(password)
        cy.get('[data-test="signup-submit"]').should('be.disabled')
    })

    // REG-004: N/A – the sign-up form has no email field (see workbook / README)

    // BUG-002: sign-up accepts an existing username without error
    it('REG-005: Register with existing username', () => {
        
        const userName = 'testuser_01'
        const passWord = '!"£$%^&*()_+'
        const bankName = 'test_01'
        cy.get('#firstName').type('firstName')
        cy.get('#lastName').type( 'lastName')
        cy.get('#username').type(userName)
        cy.get('#password').type(passWord)
        cy.get('#confirmPassword').type(passWord)
        cy.get('[data-test="signup-submit"]').click()
        cy.url().should('include', '/signin')
        cy.login(userName,passWord)
        cy.get('[data-test="user-onboarding-dialog-content"]').should('be.visible')
        cy.get('[data-test="user-onboarding-dialog-title"]').should('be.visible').and('contain','Get Started with Real World App')   
        cy.get('[data-test="sidenav-username"]').should('be.visible').and('contain',userName)
        cy.get('[data-test="user-onboarding-next"]').click()
        cy.get('#bankaccount-bankName-input').type(bankName)
        cy.get('#bankaccount-routingNumber-input').type('111000038')
        cy.get('#bankaccount-accountNumber-input').type('160110125011')
        cy.get('[data-test="bankaccount-submit"]').click()
        cy.get('[data-test="user-onboarding-dialog-title"]').should('be.visible').and('contain','Finished')
        cy.get('[data-test="user-onboarding-next"]').click()
        cy.get('[data-test="sidenav-username"]').should('be.visible').and('contain',userName)
        cy.get('[data-test="sidenav-signout"]').click()
        cy.visit('/signup')
        cy.signUpForm('test_first_name','test_last_name',userName,passWord)
        cy.login(userName,passWord)
        // Τι περιμένουμε;

    })

    it('REG-006: Register with mismatched passwords', () => {
        
        const password = 'test_!£$'
        const differentPassword = 'test_$%^&'
        
        cy.get('#firstName').type('test_first_name')
        cy.get('#lastName').type('test_last_name')
        cy.get('#username').type('user_test')
        cy.get('#password').type(password)
        cy.get('#confirmPassword').type(differentPassword)
        cy.get('#confirmPassword-helper-text').should('be.visible').and('contain','Password does not match') 
        cy.get('[data-test="signup-submit"]').should('be.disabled')
    })

    it('REG-007: Register with weak password (3 characters) is blocked', () => {
        
        const username = 'user_test'
        const inValidPassword = 'tes'

        cy.get('#firstName').type('test_first_name')
        cy.get('#lastName').type('test_last_name')
        cy.get('#username').type(username)
        cy.get('#password').type(inValidPassword)
        cy.get('#password-helper-text').should('be.visible').and('contain','Password must contain at least 4 characters') 
        cy.get('#confirmPassword').type(inValidPassword)
        cy.get('[data-test="signup-submit"]').should('be.disabled')
    })

    it('REG-EXTRA-002: Password with exactly 4 characters is accepted', () => {
        
        const username = `user${Date.now()}`
        const fourCharPassword = 'test'

        cy.get('#firstName').type('test_first_name')
        cy.get('#lastName').type('test_last_name')
        cy.get('#username').type(username)
        cy.get('#password').type(fourCharPassword)
        cy.get('#confirmPassword').type(fourCharPassword)
        cy.get('[data-test="signup-submit"]').should('be.enabled').click()

        cy.url().should('include', '/signin')
        cy.login(username,fourCharPassword)
        cy.get('[data-test="user-onboarding-dialog-content"]').should('be.visible')
        cy.get('[data-test="user-onboarding-dialog-title"]').should('be.visible').and('contain','Get Started with Real World App')   
        cy.get('[data-test="sidenav-username"]').should('be.visible').and('contain',username)
    })

    it('REG-008: Register with valid information and confirm', () => {


        const userName = `testuser_${Date.now()}`
        const passWord = 'test_!"£$'
        const bankName = 'test_01'
        
        cy.get('#firstName').type('test_01')
        cy.get('#lastName').type( 'lastName_01')
        cy.get('#username').type(userName)
        cy.get('#password').type(passWord)
        cy.get('#confirmPassword').type(passWord)
        cy.get('[data-test="signup-submit"]').click()
        cy.url().should('include', '/signin')
        cy.login(userName,passWord)
        cy.get('[data-test="user-onboarding-dialog-content"]').should('be.visible')
        cy.get('[data-test="user-onboarding-dialog-title"]').should('be.visible').and('contain','Get Started with Real World App')   
        cy.get('[data-test="sidenav-username"]').should('be.visible').and('contain',userName)
        cy.get('[data-test="user-onboarding-next"]').click()
        cy.get('[data-test="user-onboarding-dialog-title"]').should('be.visible')
        cy.get('#bankaccount-bankName-input').type(bankName)
        cy.get('#bankaccount-routingNumber-input').type('111000038')
        cy.get('#bankaccount-accountNumber-input').type('160110125011')
        cy.get('[data-test="bankaccount-submit"]').click()
        cy.get('[data-test="user-onboarding-dialog-title"]').should('be.visible').and('contain','Finished')
        cy.get('[data-test="user-onboarding-next"]').click()
        cy.get('[data-test="sidenav-bankaccounts"]').click()
        cy.url().should('include','/bankaccounts')
        cy.get('[data-test="bankaccount-list"]').should('contain', bankName)

    })
})