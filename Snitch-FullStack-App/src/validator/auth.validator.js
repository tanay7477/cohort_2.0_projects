import { body, validationResult } from "express-validator"

function validateRequest(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
    }
    next()
}



export const validateRegisterUser = [
    body('email').isEmail().withMessage('Invalid email format'),
    body('contact').notEmpty().withMessage("contact is required")
        .isLength({ min: 10, max: 10 }).withMessage("contact must be of length 10"),
    //we can use regex here to keep 10 digit number
    body('password').isLength({ min: 6 }).withMessage('password must be atlest 6 character'),
    body("fullname").notEmpty().withMessage("fullname is required").length({ min: 3 }).withMessage('fullname must be atleast 3 character'),

    validateRequest()
] 