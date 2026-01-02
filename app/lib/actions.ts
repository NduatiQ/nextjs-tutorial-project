'use server'
import {z} from 'zod';
import postgres from 'postgres';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { signIn } from '@/auth';
import {AuthError} from 'next-auth';
const FormSchema = z.object({
    id: z.string(),
    customerId: z.string({
        invalid_type_error: 'Please select a customer.'
    }),
    amount: z.coerce.number()
    .gt(0, {message: 'Please enter an amount greater than $0'}),
    status: z.enum(['pending', 'paid'],{
        invalid_type_error: 'Please select an invoice status',
    }),
    date: z.string(),
});
const CreateInvoice = FormSchema.omit({id: true, date: true});
const sql = postgres(process.env.POSTGRES_URL!, {ssl: 'require'});

//Create the state type for error handling in the create-form.tsx
export type State = {
    errors?: {
        customerId?: string[];
        amount?: string[];
        status?: string[];
    };
    message?: string | null;
};

//Update invoices
const UpdateInvoice = FormSchema.omit({id: true, date: true});

export async function createInvoice(prevState: State, formdata: FormData){
const validateFields = CreateInvoice.safeParse ({
    customerId: formdata.get('customerId'),
    amount: formdata.get('amount'),
    status: formdata.get('status'),
});

//Check if the form fields were validated correctly
//If form validation fails, return errors early, otherwise continue
if (!validateFields.success){
    return{
    errors: validateFields.error.flatten().fieldErrors,
    message: 'Missing fields. Failed to Create Invoice',
};
}
 const {customerId, amount, status} = validateFields.data;
//It is good praactice to store monetary values in cents in your DB
const amountInCents = amount * 100;
//Create a new date in format YYYY-MM-DD
const date = new Date().toISOString().split('T')[0];
try{
await sql `
INSERT INTO invoices (customer_id, amount, status, date)
VALUES (${customerId}, ${amountInCents}, ${status}, ${date})
`;
}catch(error){
    console.error(error);
    return{
        message: 'Database error: Failed to create the invoice.'
    }
}
//Revalidate the invoices page to update and reflect the change
revalidatePath('/dashboard/invoices');

//Then redirect the user to the invoices page with the new data fetched from the database
redirect('/dashboard/invoices');

}

//This is the function to update the invoices
export async function updateInvoice(id: string, prevState: State, formData: FormData){
    const validateFields = UpdateInvoice.safeParse({
        customerId: formData.get('customerId'),
        amount: formData.get('amount'),
        status: formData.get('status'),

    });

    if (!validateFields.success){
    return{
    errors: validateFields.error.flatten().fieldErrors,
    message: 'Missing fields. Failed to Create Invoice',
};
    }

    const {customerId, amount, status} = validateFields.data;

    const amountInCents = amount * 100;
    try{
     await sql `
     UPDATE invoices SET customer_id = 
     ${customerId} , amount = ${amountInCents}, status = ${status}
     WHERE id = ${id}
     `;
    }catch (error){
        console.error(error);
        return{
            message: 'Database error: Failed to update the invoice.'
        }
    }

     revalidatePath('/dashboard/invoices');
     redirect('/dashboard/invoices');
}

//Then a server component to delete invoices by id
export async function deleteInvoice(id:string){
    //This is a manually simulated error
    //throw new Error('Failed to Delete Invoice');
    await sql `
    DELETE FROM invoices WHERE id=${id}
    `;

    revalidatePath('/dashboard/invoices');
}

//Create a new server action to handle user login
export async function authenticate(
    prevState: string | undefined,
    formData: FormData,
){
    try{
        await signIn ('credentials', formData);
    }catch (error){
        if (error instanceof AuthError){
            switch (error.type){
                case 'CredentialsSignin':
                return 'Invalid credentials. Please try again.';
                default:
                    return 'Something went wrong.';
            }
        }
        throw error;
    }
}