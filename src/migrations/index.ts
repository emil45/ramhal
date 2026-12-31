import * as migration_20260917_050507_initial_schema from './20260917_050507_initial_schema';
import * as migration_20260917_172914_books_review_fields from './20260917_172914_books_review_fields';
import * as migration_20260918_051142_carts_collection from './20260918_051142_carts_collection';
import * as migration_20260918_122803_books_url_slug from './20260918_122803_books_url_slug';
import * as migration_20260919_191433_orders_and_payments from './20260919_191433_orders_and_payments';
import * as migration_20260920_045628_media_storage_prefix from './20260920_045628_media_storage_prefix';
import * as migration_20260922_062811_google_sign_in from './20260922_062811_google_sign_in';
import * as migration_20260922_105315_news_images_and_links from './20260922_105315_news_images_and_links';
import * as migration_20260922_130000_money_to_major_units from './20260922_130000_money_to_major_units';
import * as migration_20260922_190439_TASK_32_admin_facelift from './20260922_190439_TASK_32_admin_facelift';
import * as migration_20260922_211550_TASK_35_book_bibliographic_metadata from './20260922_211550_TASK_35_book_bibliographic_metadata';
import * as migration_20260923_122827_add_pages_content_fields from './20260923_122827_add_pages_content_fields';
import * as migration_20260923_122843_remove_pages_body_field from './20260923_122843_remove_pages_body_field';
import * as migration_20260923_123213_add_pages_section_heading_concluding_style from './20260923_123213_add_pages_section_heading_concluding_style';
import * as migration_20260923_123752_add_pages_meta_description from './20260923_123752_add_pages_meta_description';
import * as migration_20260924_044201_remove_visibility_windows from './20260924_044201_remove_visibility_windows';
import * as migration_20261029_212922_add_order_contact_fields from './20261029_212922_add_order_contact_fields';
import * as migration_20261029_220211_remove_unused_series_fields from './20261029_220211_remove_unused_series_fields';
import * as migration_20261029_220335_lessons_admin from './20261029_220335_lessons_admin';
import * as migration_20261029_220900_seed_courses from './20261029_220900_seed_courses';
import * as migration_20261103_182815_preview_pdf from './20261103_182815_preview_pdf';
import * as migration_20261103_183652_book_colors from './20261103_183652_book_colors';
import * as migration_20261103_190029_color_name_not_localized from './20261103_190029_color_name_not_localized';
import * as migration_20261104_150427_shipping_amounts_per_currency from './20261104_150427_shipping_amounts_per_currency';
import * as migration_20261118_151208_shop_publisher_sale_new from './20261118_151208_shop_publisher_sale_new';
import * as migration_20261118_200100_featured_on_homepage from './20261118_200100_featured_on_homepage';
import * as migration_20261129_005907_recorded_lessons from './20261129_005907_recorded_lessons';
import * as migration_20261129_141444_news_mobile_images from './20261129_141444_news_mobile_images';
import * as migration_20261224_171446_news_artwork_and_details from './20261224_171446_news_artwork_and_details';
import * as migration_20261230_144732_one_shekel_price from './20261230_144732_one_shekel_price';
import * as migration_20261230_151535_contact_page_details from './20261230_151535_contact_page_details';
import * as migration_20261230_152138_news_pictures_per_language from './20261230_152138_news_pictures_per_language';
import * as migration_20261230_174402_series_lesson_count_optional from './20261230_174402_series_lesson_count_optional';
import * as migration_20261230_174633_contact_more_phones from './20261230_174633_contact_more_phones';
import * as migration_20261230_175200_site_header from './20261230_175200_site_header';
import * as migration_20261231_054314_home_page from './20261231_054314_home_page';
import * as migration_20261231_111412_payload_security_update from './20261231_111412_payload_security_update';
import * as migration_20261231_165614_schedule_weekdays_and_teacher from './20261231_165614_schedule_weekdays_and_teacher';
import * as migration_20261231_201751_site_logo from './20261231_201751_site_logo';

export const migrations = [
  {
    up: migration_20260917_050507_initial_schema.up,
    down: migration_20260917_050507_initial_schema.down,
    name: '20260917_050507_initial_schema',
  },
  {
    up: migration_20260917_172914_books_review_fields.up,
    down: migration_20260917_172914_books_review_fields.down,
    name: '20260917_172914_books_review_fields',
  },
  {
    up: migration_20260918_051142_carts_collection.up,
    down: migration_20260918_051142_carts_collection.down,
    name: '20260918_051142_carts_collection',
  },
  {
    up: migration_20260918_122803_books_url_slug.up,
    down: migration_20260918_122803_books_url_slug.down,
    name: '20260918_122803_books_url_slug',
  },
  {
    up: migration_20260919_191433_orders_and_payments.up,
    down: migration_20260919_191433_orders_and_payments.down,
    name: '20260919_191433_orders_and_payments',
  },
  {
    up: migration_20260920_045628_media_storage_prefix.up,
    down: migration_20260920_045628_media_storage_prefix.down,
    name: '20260920_045628_media_storage_prefix',
  },
  {
    up: migration_20260922_062811_google_sign_in.up,
    down: migration_20260922_062811_google_sign_in.down,
    name: '20260922_062811_google_sign_in',
  },
  {
    up: migration_20260922_105315_news_images_and_links.up,
    down: migration_20260922_105315_news_images_and_links.down,
    name: '20260922_105315_news_images_and_links',
  },
  {
    up: migration_20260922_130000_money_to_major_units.up,
    down: migration_20260922_130000_money_to_major_units.down,
    name: '20260922_130000_money_to_major_units',
  },
  {
    up: migration_20260922_190439_TASK_32_admin_facelift.up,
    down: migration_20260922_190439_TASK_32_admin_facelift.down,
    name: '20260922_190439_TASK_32_admin_facelift',
  },
  {
    up: migration_20260922_211550_TASK_35_book_bibliographic_metadata.up,
    down: migration_20260922_211550_TASK_35_book_bibliographic_metadata.down,
    name: '20260922_211550_TASK_35_book_bibliographic_metadata',
  },
  {
    up: migration_20260923_122827_add_pages_content_fields.up,
    down: migration_20260923_122827_add_pages_content_fields.down,
    name: '20260923_122827_add_pages_content_fields',
  },
  {
    up: migration_20260923_122843_remove_pages_body_field.up,
    down: migration_20260923_122843_remove_pages_body_field.down,
    name: '20260923_122843_remove_pages_body_field',
  },
  {
    up: migration_20260923_123213_add_pages_section_heading_concluding_style.up,
    down: migration_20260923_123213_add_pages_section_heading_concluding_style.down,
    name: '20260923_123213_add_pages_section_heading_concluding_style',
  },
  {
    up: migration_20260923_123752_add_pages_meta_description.up,
    down: migration_20260923_123752_add_pages_meta_description.down,
    name: '20260923_123752_add_pages_meta_description',
  },
  {
    up: migration_20260924_044201_remove_visibility_windows.up,
    down: migration_20260924_044201_remove_visibility_windows.down,
    name: '20260924_044201_remove_visibility_windows',
  },
  {
    up: migration_20261029_212922_add_order_contact_fields.up,
    down: migration_20261029_212922_add_order_contact_fields.down,
    name: '20261029_212922_add_order_contact_fields',
  },
  {
    up: migration_20261029_220211_remove_unused_series_fields.up,
    down: migration_20261029_220211_remove_unused_series_fields.down,
    name: '20261029_220211_remove_unused_series_fields',
  },
  {
    up: migration_20261029_220335_lessons_admin.up,
    down: migration_20261029_220335_lessons_admin.down,
    name: '20261029_220335_lessons_admin',
  },
  {
    up: migration_20261029_220900_seed_courses.up,
    down: migration_20261029_220900_seed_courses.down,
    name: '20261029_220900_seed_courses',
  },
  {
    up: migration_20261103_182815_preview_pdf.up,
    down: migration_20261103_182815_preview_pdf.down,
    name: '20261103_182815_preview_pdf',
  },
  {
    up: migration_20261103_183652_book_colors.up,
    down: migration_20261103_183652_book_colors.down,
    name: '20261103_183652_book_colors',
  },
  {
    up: migration_20261103_190029_color_name_not_localized.up,
    down: migration_20261103_190029_color_name_not_localized.down,
    name: '20261103_190029_color_name_not_localized',
  },
  {
    up: migration_20261104_150427_shipping_amounts_per_currency.up,
    down: migration_20261104_150427_shipping_amounts_per_currency.down,
    name: '20261104_150427_shipping_amounts_per_currency',
  },
  {
    up: migration_20261118_151208_shop_publisher_sale_new.up,
    down: migration_20261118_151208_shop_publisher_sale_new.down,
    name: '20261118_151208_shop_publisher_sale_new',
  },
  {
    up: migration_20261118_200100_featured_on_homepage.up,
    down: migration_20261118_200100_featured_on_homepage.down,
    name: '20261118_200100_featured_on_homepage',
  },
  {
    up: migration_20261129_005907_recorded_lessons.up,
    down: migration_20261129_005907_recorded_lessons.down,
    name: '20261129_005907_recorded_lessons',
  },
  {
    up: migration_20261129_141444_news_mobile_images.up,
    down: migration_20261129_141444_news_mobile_images.down,
    name: '20261129_141444_news_mobile_images',
  },
  {
    up: migration_20261224_171446_news_artwork_and_details.up,
    down: migration_20261224_171446_news_artwork_and_details.down,
    name: '20261224_171446_news_artwork_and_details',
  },
  {
    up: migration_20261230_144732_one_shekel_price.up,
    down: migration_20261230_144732_one_shekel_price.down,
    name: '20261230_144732_one_shekel_price',
  },
  {
    up: migration_20261230_151535_contact_page_details.up,
    down: migration_20261230_151535_contact_page_details.down,
    name: '20261230_151535_contact_page_details',
  },
  {
    up: migration_20261230_152138_news_pictures_per_language.up,
    down: migration_20261230_152138_news_pictures_per_language.down,
    name: '20261230_152138_news_pictures_per_language',
  },
  {
    up: migration_20261230_174402_series_lesson_count_optional.up,
    down: migration_20261230_174402_series_lesson_count_optional.down,
    name: '20261230_174402_series_lesson_count_optional',
  },
  {
    up: migration_20261230_174633_contact_more_phones.up,
    down: migration_20261230_174633_contact_more_phones.down,
    name: '20261230_174633_contact_more_phones',
  },
  {
    up: migration_20261230_175200_site_header.up,
    down: migration_20261230_175200_site_header.down,
    name: '20261230_175200_site_header',
  },
  {
    up: migration_20261231_054314_home_page.up,
    down: migration_20261231_054314_home_page.down,
    name: '20261231_054314_home_page',
  },
  {
    up: migration_20261231_111412_payload_security_update.up,
    down: migration_20261231_111412_payload_security_update.down,
    name: '20261231_111412_payload_security_update',
  },
  {
    up: migration_20261231_165614_schedule_weekdays_and_teacher.up,
    down: migration_20261231_165614_schedule_weekdays_and_teacher.down,
    name: '20261231_165614_schedule_weekdays_and_teacher',
  },
  {
    up: migration_20261231_201751_site_logo.up,
    down: migration_20261231_201751_site_logo.down,
    name: '20261231_201751_site_logo'
  },
];
