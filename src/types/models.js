/**
 * JSDoc model definitions mirroring the Laravel models & API resources.
 * Import with: `/** @typedef {import('@/types/models').Pet} Pet *\/`
 */

/**
 * @typedef {Object} User
 * @property {number} id
 * @property {string} name
 * @property {string} email
 * @property {string|null} phone
 * @property {'user'|'admin'} role
 * @property {boolean} is_active
 * @property {string|null} avatar          Relative storage path or absolute URL (social login)
 * @property {string|null} email_verified_at
 * @property {string} created_at
 */

/**
 * @typedef {Object} PetPhoto
 * @property {number} id
 * @property {number} pet_id
 * @property {string} path
 * @property {boolean} is_primary
 */

/**
 * @typedef {Object} Pet
 * @property {number} id
 * @property {number} user_id
 * @property {string} name
 * @property {string} type
 * @property {string|null} breed
 * @property {'male'|'female'|'unknown'|null} gender
 * @property {string|null} date_of_birth
 * @property {string|null} color
 * @property {string|null} weight
 * @property {string|null} characteristics
 * @property {PetPhoto[]} photos
 */

/**
 * @typedef {Object} HealthDocument
 * @property {number} id
 * @property {string} path
 * @property {string} original_name
 * @property {string} mime_type
 * @property {number} size
 */

/**
 * @typedef {Object} HealthRecord
 * @property {number} id
 * @property {number} pet_id
 * @property {'medical_history'|'vet_visit'|'treatment'|'disease'|'medication'} record_type
 * @property {string} title
 * @property {string|null} description
 * @property {string|null} date
 * @property {string|null} vet_name
 * @property {string|null} clinic_name
 * @property {string|null} medication_name
 * @property {string|null} dosage
 * @property {string|null} start_date
 * @property {string|null} end_date
 * @property {boolean|null} is_ongoing
 * @property {HealthDocument[]} documents
 */

/**
 * @typedef {Object} MedicationSchedule
 * @property {number} id
 * @property {number} health_record_id
 * @property {string} timezone
 * @property {string[]} times        "HH:mm"
 * @property {boolean} is_active
 * @property {string|null} next_due_at
 */

/**
 * @typedef {Object} Vaccination
 * @property {number} id
 * @property {string} vaccine_name
 * @property {string} given_date
 * @property {string|null} next_due_date
 * @property {string|null} vet_name
 * @property {string|null} batch_number
 * @property {string|null} notes
 */

/**
 * @typedef {Object} Reminder
 * @property {number} id
 * @property {number} pet_id
 * @property {'vaccination'|'medication'|'deworming'|'vet_appointment'|'grooming'} type
 * @property {string} title
 * @property {string|null} description
 * @property {string} due_date
 * @property {string|null} remind_at
 * @property {boolean} is_completed
 * @property {boolean} is_dismissed
 * @property {{id:number,name:string,type:string}} [pet]
 */

/**
 * @typedef {Object} ReportPhoto
 * @property {number} id
 * @property {string} url
 */

/**
 * Lost / found / stray report resource. The date key is `lost_at`, `found_at` or `spotted_at`.
 * @typedef {Object} CommunityReport
 * @property {number} id
 * @property {boolean} [is_owner]
 * @property {boolean} [is_reporter]
 * @property {string|null} pet_name
 * @property {'dog'|'cat'|'bird'|'rabbit'|'other'} pet_type
 * @property {string|null} breed
 * @property {'male'|'female'|'unknown'} gender
 * @property {string} color
 * @property {string|null} [animal_condition]
 * @property {string|null} age_description
 * @property {string|null} distinguishing_features
 * @property {string} description
 * @property {string} location_name
 * @property {number} latitude
 * @property {number} longitude
 * @property {string} contact_name
 * @property {string} contact_phone
 * @property {string|null} whatsapp_number
 * @property {string} status
 * @property {ReportPhoto[]} photos
 * @property {string|null} [flagged_at]
 * @property {string|null} [flag_reason]
 */

/**
 * @typedef {Object} PetMatchItem
 * @property {number} id
 * @property {number} score                  0–100 points (not a probability)
 * @property {{breakdown: Object<string,{points:number,maximum:number,reason:string}>, distance_km:number, days_between:number}} details
 * @property {'lost'|'found'} candidate_type
 * @property {CommunityReport} candidate
 */

/**
 * @typedef {Object} PetServiceListing
 * @property {number} id
 * @property {boolean} [is_owner]
 * @property {string} name
 * @property {string} service_type
 * @property {string} description
 * @property {string|null} short_description
 * @property {string} price_from
 * @property {string|null} price_to
 * @property {string} currency
 * @property {string} location_name
 * @property {number} latitude
 * @property {number} longitude
 * @property {string} contact_phone
 * @property {string|null} contact_email
 * @property {Object<string,string>|null} opening_hours
 * @property {'pending'|'approved'|'rejected'|'removed'} [status]
 * @property {string|null} [rejection_reason]
 * @property {ReportPhoto[]} photos
 */

/**
 * @typedef {Object} PetRental
 * @property {number} id
 * @property {boolean} is_owner
 * @property {string} pet_name
 * @property {string} pet_type
 * @property {string|null} breed
 * @property {string} gender
 * @property {number} price_per_day
 * @property {string} location_name
 * @property {string} available_from
 * @property {string} available_to
 * @property {'active'|'paused'|'closed'} status
 * @property {ReportPhoto[]} photos
 */

/**
 * @typedef {Object} PetRentalRequest
 * @property {number} id
 * @property {PetRental} [pet_rental]
 * @property {{id:number,name:string}} [requester]
 * @property {string} start_date
 * @property {string} end_date
 * @property {string|null} message
 * @property {string|null} purpose
 * @property {string|null} owner_response
 * @property {'pending'|'accepted'|'rejected'|'cancelled'} status
 * @property {boolean} is_owner
 */

/**
 * @typedef {Object} Business
 * @property {number} id
 * @property {number} business_type_id
 * @property {{id:number,name:string}} [business_type]
 * @property {string} name
 * @property {string|null} description
 * @property {string} phone
 * @property {string} email
 * @property {'pending'|'approved'|'rejected'} status
 * @property {string|null} rejection_reason
 * @property {{id:number,document_type:string,file_path:string,original_name:string}[]} [documents]
 */

/**
 * @typedef {Object} Product
 * @property {number} id
 * @property {number} user_id
 * @property {number} product_category_id
 * @property {string} name
 * @property {string|null} description
 * @property {string} price
 * @property {number} quantity
 * @property {string|null} brand
 * @property {string[]} photos       Relative storage paths
 * @property {boolean} is_approved
 * @property {boolean} is_active
 * @property {string|null} rejection_reason
 */

/**
 * @typedef {Object} PetSaleListing
 * @property {number} id
 * @property {number} user_id
 * @property {string} pet_type
 * @property {string|null} breed
 * @property {string|null} age
 * @property {'male'|'female'|'unknown'} gender
 * @property {string} price
 * @property {boolean} is_negotiable
 * @property {string[]} photos
 * @property {string[]} certificates
 * @property {'available'|'reserved'|'sold'} status
 * @property {boolean} is_approved
 */

/**
 * @typedef {Object} ServiceBooking
 * @property {number} id
 * @property {string} reference        UUID — used as `booking_reference` for reviews
 * @property {number} pet_service_id
 * @property {string} scheduled_at
 * @property {string|null} message
 * @property {string|null} provider_response
 * @property {'pending'|'accepted'|'rejected'|'completed'|'cancelled'} status
 */

/**
 * @typedef {Object} MarketplaceOrder
 * @property {number} id
 * @property {string} reference
 * @property {number|null} product_id
 * @property {number|null} pet_sale_listing_id
 * @property {number} quantity
 * @property {string} unit_price
 * @property {string} total_price
 * @property {string} currency
 * @property {'pending'|'accepted'|'rejected'|'completed'|'cancelled'} status
 */

/**
 * @typedef {Object} Review
 * @property {number} id
 * @property {{id:number,name:string}} [user]
 * @property {string} reviewable_type
 * @property {number} reviewable_id
 * @property {number} rating
 * @property {string|null} comment
 * @property {boolean} is_approved
 * @property {string|null} rejection_reason
 */

/**
 * @typedef {Object} AppNotification
 * @property {number} id
 * @property {string} type
 * @property {string} title
 * @property {string|null} body
 * @property {Object|null} data
 * @property {string|null} action_url
 * @property {boolean} is_read
 * @property {string} created_at
 */

/**
 * @typedef {Object} Paginated
 * @property {Array} items
 * @property {number} page
 * @property {number} lastPage
 * @property {number} total
 * @property {number} perPage
 */

export {};
